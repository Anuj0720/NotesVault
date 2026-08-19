const Subject = require("../models/Subject");
const Note = require("../models/Note");
const AccessRequest = require("../models/AccessRequest");

// Public: list all subjects, with the requesting user's access status attached
async function listSubjects(req, res, next) {
  try {
    const subjects = await Subject.find().sort({ name: 1 }).lean();
    const noteCounts = await Note.aggregate([
      { $group: { _id: "$subject", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(noteCounts.map((n) => [String(n._id), n.count]));

    let statusMap = new Map();
    if (req.user) {
      const requests = await AccessRequest.find({ user: req.user._id }).lean();
      statusMap = new Map(requests.map((r) => [String(r.subject), r.status]));
    }

    const result = subjects.map((s) => ({
      id: s._id,
      name: s.name,
      description: s.description,
      icon: s.icon,
      noteCount: countMap.get(String(s._id)) || 0,
      status: req.user?.isAdmin
        ? "approved"
        : statusMap.get(String(s._id)) || "locked",
    }));

    res.json({ subjects: result });
  } catch (err) {
    next(err);
  }
}

// Admin only: create a subject
async function createSubject(req, res, next) {
  try {
    const { name, description, icon } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Subject name is required" });
    }

    const existing = await Subject.findOne({ name });
    if (existing) {
      return res.status(409).json({ message: "A subject with this name already exists" });
    }

    const subject = await Subject.create({ name, description, icon });
    res.status(201).json({ subject });
  } catch (err) {
    next(err);
  }
}

// Admin only: update subject details
async function updateSubject(req, res, next) {
  try {
    const { name, description, icon } = req.body;
    const subject = await Subject.findByIdAndUpdate(
      req.params.subjectId,
      { $set: { name, description, icon } },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }
    res.json({ subject });
  } catch (err) {
    next(err);
  }
}

// Admin only: delete a subject (and its notes/requests)
async function deleteSubject(req, res, next) {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    await Note.deleteMany({ subject: subject._id });
    await AccessRequest.deleteMany({ subject: subject._id });

    res.json({ message: "Subject deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = { listSubjects, createSubject, updateSubject, deleteSubject };
