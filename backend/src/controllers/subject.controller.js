const Subject = require("../models/Subject");
const Note = require("../models/Note");
const AccessRequest = require("../models/AccessRequest");
const { ACCESS_REQUEST_COOLDOWN_HOURS } = require("../config/constants");

const COOLDOWN_MS = ACCESS_REQUEST_COOLDOWN_HOURS * 60 * 60 * 1000;

// Admin: list subjects with note count + approved user count
async function listAdminSubjects(req, res, next) {
  try {
    const subjects = await Subject.find().sort({ name: 1 }).lean();

    const [noteCounts, approvedCounts] = await Promise.all([
      Note.aggregate([{ $group: { _id: "$subject", count: { $sum: 1 } } }]),
      AccessRequest.aggregate([
        { $match: { status: "approved" } },
        { $group: { _id: "$subject", count: { $sum: 1 } } },
      ]),
    ]);

    const noteMap = new Map(noteCounts.map((n) => [String(n._id), n.count]));
    const approvedMap = new Map(approvedCounts.map((a) => [String(a._id), a.count]));

    const result = subjects.map((s) => ({
      id: s._id,
      name: s.name,
      description: s.description,
      icon: s.icon,
      noteCount: noteMap.get(String(s._id)) || 0,
      approvedUserCount: approvedMap.get(String(s._id)) || 0,
    }));

    res.json({ subjects: result });
  } catch (err) {
    next(err);
  }
}

// Admin: single subject with its notes (in order) and approved users
async function getAdminSubjectDetail(req, res, next) {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) return res.status(404).json({ message: "Subject not found" });

    const notes = await Note.find({ subject: subjectId })
      .sort({ orderIndex: 1 })
      .select("-filePath");

    const approvedRequests = await AccessRequest.find({
      subject: subjectId,
      status: "approved",
    }).populate("user", "name email");

    res.json({
      subject: { id: subject._id, name: subject.name, description: subject.description },
      notes,
      approvedUsers: approvedRequests.map((r) => ({
        requestId: r._id,
        userId: r.user._id,
        name: r.user.name,
        email: r.user.email,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// Admin: revoke a user's approved access to a subject
async function revokeAccess(req, res, next) {
  try {
    const { subjectId, userId } = req.params;

    const request = await AccessRequest.findOneAndUpdate(
      { subject: subjectId, user: userId, status: "approved" },
      { status: "rejected", decidedAt: new Date() },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: "No approved access found for this user" });
    }

    res.json({ message: "Access revoked" });
  } catch (err) {
    next(err);
  }
}

// Public: list all subjects, with the requesting user's access status attached
async function listSubjects(req, res, next) {
  try {
    const subjects = await Subject.find().sort({ name: 1 }).lean();
    const noteCounts = await Note.aggregate([
      { $group: { _id: "$subject", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(noteCounts.map((n) => [String(n._id), n.count]));

    let statusMap = new Map();
    let retryAtMap = new Map();

    if (req.user) {
      const requests = await AccessRequest.find({ user: req.user._id }).lean();
      statusMap = new Map(requests.map((r) => [String(r.subject), r.status]));

      requests
        .filter((r) => r.status === "rejected")
        .forEach((r) => {
          const decidedAt = r.decidedAt || r.updatedAt;
          const retryAt = new Date(
            new Date(decidedAt).getTime() + COOLDOWN_MS
          );
          retryAtMap.set(String(r.subject), retryAt);
        });
    }

    let approvedCountMap = new Map();
    if (req.user?.isAdmin) {
      const approvedCounts = await AccessRequest.aggregate([
        { $match: { status: "approved" } },
        { $group: { _id: "$subject", count: { $sum: 1 } } },
      ]);
      approvedCountMap = new Map(approvedCounts.map((c) => [String(c._id), c.count]));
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
      ...(retryAtMap.has(String(s._id)) && {
        retryAt: retryAtMap.get(String(s._id)),
      }),
      ...(req.user?.isAdmin && {
        approvedUserCount: approvedCountMap.get(String(s._id)) || 0,
      }),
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

module.exports = {
  listSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  listAdminSubjects,
  getAdminSubjectDetail,
  revokeAccess,
};
