const AccessRequest = require("../models/AccessRequest");
const Subject = require("../models/Subject");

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

    if (existing) {
      return res.status(409).json({
        message: `You already have a ${existing.status} request for this subject`,
      });
    }

    const request = await AccessRequest.create({
      user: req.user._id,
      subject: subjectId,
      status: "pending",
    });

    res.status(201).json({ request });
  } catch (err) {
    next(err);
  }
}

module.exports = { requestAccess, getMyRequests };
