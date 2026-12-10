const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const validator = require("validator");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { signToken } = require("../utils/token");
const { sendMail } = require("../utils/email");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
    hasPassword: Boolean(user.passwordHash),
    bio: user.bio || "",
    profilePicture: user.profilePicture || null,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = validator.normalizeEmail(email) || email.toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken(user._id);

    res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        message: "This account uses Google Sign-In. Continue with Google instead.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);

    res.json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

// Sign in (or silently register) via a Google ID token from the frontend button
async function googleAuth(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: "Missing Google ID token" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload?.email_verified) {
      return res.status(401).json({ message: "Google email is not verified" });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
      });
    } else if (!user.googleId) {
      // Existing password-based account, same email - link the Google identity
      user.googleId = payload.sub;
      await user.save();
    }

    const token = signToken(user._id);
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    if (err.message?.includes("Token used too late") || err.message?.includes("Wrong recipient")) {
      return res.status(401).json({ message: "Google sign-in failed. Please try again." });
    }
    next(err);
  }
}

// Request a password reset email. Always responds the same way regardless
// of whether the email exists, so the endpoint can't be used to enumerate users.
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const genericResponse = {
      message: "If an account exists for that email, a reset link has been sent.",
    };

    const user = await User.findOne({ email: email.toLowerCase() });

    // Google-only accounts have no password to reset
    if (!user || !user.passwordHash) {
      return res.json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetUrl = `${process.env.CLIENT_ORIGIN}/reset-password?token=${rawToken}`;

    await sendMail({
      to: user.email,
      subject: "Reset your NoteVault password",
      html: `
        <p>Hi ${user.name},</p>
        <p>Click the link below to reset your NoteVault password. This link expires in 1 hour.</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    });

    res.json(genericResponse);
  } catch (err) {
    next(err);
  }
}

// Complete a password reset using the token emailed to the user
async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token and new password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "This reset link is invalid or has expired" });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Password updated. You can now log in." });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

// Logged-in user: update name and/or bio
async function updateProfile(req, res, next) {
  try {
    const { name, bio } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      req.user.name = name.trim();
    }

    if (bio !== undefined) {
      if (bio.length > 200) {
        return res.status(400).json({ message: "Bio must be 200 characters or fewer" });
      }
      req.user.bio = bio.trim();
    }

    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (err) {
    next(err);
  }
}

// Logged-in user: set a new password. Requires the current password only
// if one already exists (Google-only accounts are setting one for the first time).
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }

    if (req.user.passwordHash) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required" });
      }
      const isMatch = await bcrypt.compare(currentPassword, req.user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
    }

    req.user.passwordHash = await bcrypt.hash(newPassword, 12);
    await req.user.save();

    res.json({ user: publicUser(req.user) });
  } catch (err) {
    next(err);
  }
}

// Logged-in user: upload/replace their profile picture
async function uploadAvatar(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file was uploaded" });
    }

    // Remove the old avatar file from disk, if one exists
    if (req.user.profilePicture) {
      const oldPath = path.join(
        __dirname,
        "..",
        "..",
        req.user.profilePicture.replace(/^\//, "")
      );
      fs.unlink(oldPath, () => {}); // best-effort, ignore errors
    }

    req.user.profilePicture = `/uploads/avatars/${req.file.filename}`;
    await req.user.save();

    res.json({ user: publicUser(req.user) });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  googleAuth,
  forgotPassword,
  resetPassword,
  me,
  updateProfile,
  changePassword,
  uploadAvatar,
};
