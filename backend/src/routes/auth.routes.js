const express = require("express");
const {
  register,
  login,
  googleAuth,
  forgotPassword,
  resetPassword,
  me,
  updateProfile,
  changePassword,
  uploadAvatar,
} = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const avatarUpload = require("../config/avatarUpload");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleAuth);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protect, me);
router.put("/me", protect, updateProfile);
router.put("/me/password", protect, changePassword);
router.post("/me/avatar", protect, avatarUpload.single("avatar"), uploadAvatar);

module.exports = router;
