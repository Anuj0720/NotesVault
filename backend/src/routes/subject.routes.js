const express = require("express");
const {
  listSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subject.controller");
const { protect, requireAdmin, optionalAuth } = require("../middleware/auth.middleware");
const { requestAccess } = require("../controllers/accessRequest.controller");

const router = express.Router();

router.get("/", optionalAuth, listSubjects);
router.post("/", protect, requireAdmin, createSubject);
router.put("/:subjectId", protect, requireAdmin, updateSubject);
router.delete("/:subjectId", protect, requireAdmin, deleteSubject);
router.post("/:subjectId/request-access", protect, requestAccess);

module.exports = router;
