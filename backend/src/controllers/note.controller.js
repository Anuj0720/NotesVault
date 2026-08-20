const fs = require("fs");
const path = require("path");
const Note = require("../models/Note");
const AccessRequest = require("../models/AccessRequest");

async function userHasAccess(userId, isAdmin, subjectId) {
  if (isAdmin) return true;
  const approved = await AccessRequest.findOne({
    user: userId,
    subject: subjectId,
    status: "approved",
  });
  return Boolean(approved);
}

// Admin only: upload one or more PDFs to a subject, appended to the end of the sequence
async function uploadNotes(req, res, next) {
  try {
    const { subjectId } = req.params;
    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).json({ message: "No files were uploaded" });
    }

    const lastNote = await Note.findOne({ subject: subjectId }).sort({ orderIndex: -1 });
    let nextOrder = lastNote ? lastNote.orderIndex + 1 : 0;

    const created = [];
    for (const file of files) {
      const note = await Note.create({
        subject: subjectId,
        filename: file.originalname,
        filePath: file.path,
        fileSizeBytes: file.size,
        orderIndex: nextOrder++,
      });
      created.push(note);
    }

    res.status(201).json({ notes: created });
  } catch (err) {
    next(err);
  }
}

// Requires access: list notes for a subject, in sequence
async function listNotesForSubject(req, res, next) {
  try {
    const { subjectId } = req.params;

    const hasAccess = await userHasAccess(req.user._id, req.user.isAdmin, subjectId);
    if (!hasAccess) {
      return res.status(403).json({ message: "You don't have access to this subject yet" });
    }

    const notes = await Note.find({ subject: subjectId })
      .sort({ orderIndex: 1 })
      .select("-filePath");

    res.json({ notes });
  } catch (err) {
    next(err);
  }
}

// Admin only: reorder notes - body: { order: [noteId1, noteId2, ...] } in desired sequence
async function reorderNotes(req, res, next) {
  try {
    const { order } = req.body;
    if (!Array.isArray(order) || order.length === 0) {
      return res.status(400).json({ message: "order must be a non-empty array of note ids" });
    }

    await Promise.all(
      order.map((noteId, index) =>
        Note.findByIdAndUpdate(noteId, { orderIndex: index })
      )
    );

    res.json({ message: "Order updated" });
  } catch (err) {
    next(err);
  }
}

// Admin only: delete a note (removes DB record + file on disk)
async function deleteNote(req, res, next) {
  try {
    const note = await Note.findByIdAndDelete(req.params.noteId);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    fs.unlink(note.filePath, (err) => {
      if (err) console.error("Failed to delete file from disk:", err.message);
    });

    res.json({ message: "Note deleted" });
  } catch (err) {
    next(err);
  }
}

// Requires access: stream the PDF inline (for in-browser viewing)
async function viewNote(req, res, next) {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });

    const hasAccess = await userHasAccess(req.user._id, req.user.isAdmin, note.subject);
    if (!hasAccess) {
      return res.status(403).json({ message: "You don't have access to this note" });
    }

    if (!fs.existsSync(note.filePath)) {
      return res.status(404).json({ message: "File missing on server" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${note.filename}"`);
    fs.createReadStream(note.filePath).pipe(res);
  } catch (err) {
    next(err);
  }
}

// Requires access: force-download the PDF
async function downloadNote(req, res, next) {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });

    const hasAccess = await userHasAccess(req.user._id, req.user.isAdmin, note.subject);
    if (!hasAccess) {
      return res.status(403).json({ message: "You don't have access to this note" });
    }

    if (!fs.existsSync(note.filePath)) {
      return res.status(404).json({ message: "File missing on server" });
    }

    res.download(path.resolve(note.filePath), note.filename);
  } catch (err) {
    next(err);
  }
}

// Requires access: metadata for the viewer (filename, subject, next/prev in sequence)
async function getNoteMeta(req, res, next) {
  try {
    const note = await Note.findById(req.params.noteId).populate("subject", "name");
    if (!note) return res.status(404).json({ message: "Note not found" });

    const hasAccess = await userHasAccess(req.user._id, req.user.isAdmin, note.subject._id);
    if (!hasAccess) {
      return res.status(403).json({ message: "You don't have access to this note" });
    }

    const siblings = await Note.find({ subject: note.subject._id })
      .sort({ orderIndex: 1 })
      .select("filename orderIndex");

    const currentIndex = siblings.findIndex((n) => String(n._id) === String(note._id));
    const next = siblings[currentIndex + 1] || null;
    const prev = siblings[currentIndex - 1] || null;

    res.json({
      note: {
        _id: note._id,
        filename: note.filename,
        subject: note.subject,
      },
      position: { index: currentIndex + 1, total: siblings.length },
      next,
      prev,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadNotes,
  listNotesForSubject,
  reorderNotes,
  deleteNote,
  viewNote,
  downloadNote,
  getNoteMeta,
};
