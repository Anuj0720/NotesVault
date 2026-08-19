const express = require("express");
const {
  listSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subject.controller");
const { protect, requireAdmin, optionalAuth } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", optionalAuth, listSubjects);
router.post("/", protect, requireAdmin, createSubject);
router.put("/:subjectId", protect, requireAdmin, updateSubject);
router.delete("/:subjectId", protect, requireAdmin, deleteSubject);

module.exports = router;
