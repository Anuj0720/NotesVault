const { verifyToken } = require("../utils/token");
const User = require("../models/User");

/**
 * Requires a valid Bearer token. Attaches the user document (minus
 * passwordHash) to req.user for downstream handlers.
 */
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const headerToken = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
    const token = headerToken || req.query.token || null;

    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/**
 * Must run after `protect`. Blocks non-admins with 403.
 */
function requireAdmin(req, res, next) {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

/**
 * Attaches req.user if a valid token is present, but never blocks
 * the request. Used for public routes that personalize output
 * when the caller happens to be logged in (e.g. subject list).
 */
async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;

    if (!token) return next();

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (user) req.user = user;

    next();
  } catch (err) {
    next(); // invalid/expired token on an optional route -> just proceed unauthenticated
  }
}

module.exports = { protect, requireAdmin, optionalAuth };
