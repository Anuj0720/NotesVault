const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: false, // not set for accounts created via Google Sign-In
    },
    googleId: {
      type: String,
      // No default here on purpose. If this were `default: null`, every
      // password-based user would get an explicit `googleId: null`, and a
      // sparse unique index still treats explicit null as "a value" -
      // causing duplicate key errors on the second such user. Leaving it
      // unset means the field is truly absent for non-Google accounts,
      // which sparse indexes correctly skip.
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    profilePicture: {
      type: String,
      default: null, // relative URL path, e.g. "/uploads/avatars/xyz.jpg"
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("User", userSchema);
