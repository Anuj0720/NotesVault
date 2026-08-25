const AccessRequest = require("../models/AccessRequest");
const Subject = require("../models/Subject");
const User = require("../models/User");
const { ACCESS_REQUEST_COOLDOWN_HOURS } = require("../config/constants");

const COOLDOWN_MS = ACCESS_REQUEST_COOLDOWN_HOURS * 60 * 60 * 1000;

// Admin: dashboard stats
async function getAdminStats(req, res, next) {
  try {
    const [pendingRequests, totalUsers, totalSubjects] = await Promise.all([
      AccessRequest.countDocuments({ status: "pending" }),
      User.countDocuments({ isAdmin: false }),
      Subject.countDocuments(),
    ]);

    res.json({ pendingRequests, totalUsers, totalSubjects });
  } catch (err) {
    next(err);
  }
}

// Admin: list requests, optionally filtered by status (defaults to pending)
async function listAllRequests(req, res, next) {
  try {
    const status = req.query.status || "pending";
    const filter = status === "all" ? {} : { status };

    const requests = await AccessRequest.find(filter)
      .populate("user", "name email")
      .populate("subject", "name")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    next(err);
  }
}

// Admin: approve a request
async function approveRequest(req, res, next) {
  try {
    const request = await AccessRequest.findByIdAndUpdate(
      req.params.requestId,
      { status: "approved", decidedAt: new Date() },
      { new: true }
    )
      .populate("user", "name email")
      .populate("subject", "name");

    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ request });
  } catch (err) {
    next(err);
  }
}

// Admin: reject a request
async function rejectRequest(req, res, next) {
  try {
    const request = await AccessRequest.findByIdAndUpdate(
      req.params.requestId,
      { status: "rejected", decidedAt: new Date() },
      { new: true }
    )
      .populate("user", "name email")
      .populate("subject", "name");

    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ request });
  } catch (err) {
    next(err);
  }
}

// Logged-in user: view their own request history
async function getMyRequests(req, res, next) {
  try {
    const requests = await AccessRequest.find({ user: req.user._id })
      .populate("subject", "name description")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    next(err);
  }
}

// Logged-in user: request access to a subject
async function requestAccess(req, res, next) {
  try {
    const { subjectId } = req.params;

    const existing = await AccessRequest.findOne({
      user: req.user._id,
      subject: subjectId,
    });

    if (!existing) {
      const request = await AccessRequest.create({
        user: req.user._id,
        subject: subjectId,
        status: "pending",
        requestedAt: new Date(),
      });
      return res.status(201).json({ request });
    }

    if (existing.status === "pending") {
      return res.status(409).json({ message: "You already have a pending request for this subject" });
    }

    if (existing.status === "approved") {
      return res.status(409).json({ message: "You already have access to this subject" });
    }

    // status === "rejected" - check cooldown before allowing a re-request
    const decidedAt = existing.decidedAt || existing.updatedAt;
    const elapsedMs = Date.now() - new Date(decidedAt).getTime();

    if (elapsedMs < COOLDOWN_MS) {
      const retryAt = new Date(new Date(decidedAt).getTime() + COOLDOWN_MS);
      const hoursLeft = Math.ceil((COOLDOWN_MS - elapsedMs) / (60 * 60 * 1000));
      return res.status(429).json({
        message: `Your last request was rejected. You can request again in ${hoursLeft} hour(s).`,
        retryAt,
      });
    }

    // Cooldown has passed - reuse the same record, reset it to pending
    existing.status = "pending";
    existing.decidedAt = null;
    existing.requestedAt = new Date();
    await existing.save();

    res.status(200).json({ request: existing });
  } catch (err) {
    next(err);
  }
}

// Admin: list approved users for one subject, for the manage-notes page
async function getApprovedUsersForSubject(req, res, next) {
  try {
    const requests = await AccessRequest.find({
      subject: req.params.subjectId,
      status: "approved",
    }).populate("user", "name email");

    res.json({ approvedUsers: requests.map((r) => ({ requestId: r._id, user: r.user })) });
  } catch (err) {
    next(err);
  }
}

// Admin: revoke a user's approved access (deletes the request; they can request again later)
async function revokeAccess(req, res, next) {
  try {
    const request = await AccessRequest.findByIdAndDelete(req.params.requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ message: "Access revoked" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  requestAccess,
  getMyRequests,
  getAdminStats,
  listAllRequests,
  approveRequest,
  rejectRequest,
  getApprovedUsersForSubject,
  revokeAccess,
};
