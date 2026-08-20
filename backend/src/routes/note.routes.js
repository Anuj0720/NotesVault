const express = require("express");
const upload = require("../config/upload");
const {
  uploadNotes,
  listNotesForSubject,
  reorderNotes,
  deleteNote,
  viewNote,
  downloadNote,
  getNoteMeta,
} = require("../controllers/note.controller");
const { protect, requireAdmin } = require("../middleware/auth.middleware");
const { getMyRequests } = require("../controllers/accessRequest.controller");

const router = express.Router();

router.get("/my-requests", protect, getMyRequests);

// Nested under a subject
router.post(
  "/subjects/:subjectId/notes",
  protect,
  requireAdmin,
  upload.array("files", 20),
  uploadNotes
);
router.get("/subjects/:subjectId/notes", protect, listNotesForSubject);
router.put("/subjects/:subjectId/notes/reorder", protect, requireAdmin, reorderNotes);

// Top-level note actions
router.get("/notes/:noteId", protect, getNoteMeta);
router.get("/notes/:noteId/view", protect, viewNote);
router.get("/notes/:noteId/download", protect, downloadNote);
router.delete("/notes/:noteId", protect, requireAdmin, deleteNote);

module.exports = router;
