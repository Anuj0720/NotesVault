const express = require("express");
const { protect, requireAdmin } = require("../middleware/auth.middleware");
const {
  getAdminStats,
  listAllRequests,
  approveRequest,
  rejectRequest,
} = require("../controllers/accessRequest.controller");
const {
  listAdminSubjects,
  getAdminSubjectDetail,
  revokeAccess,
} = require("../controllers/subject.controller");

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/stats", getAdminStats);
router.get("/requests", listAllRequests);
router.post("/requests/:requestId/approve", approveRequest);
router.post("/requests/:requestId/reject", rejectRequest);

router.get("/subjects", listAdminSubjects);
router.get("/subjects/:subjectId", getAdminSubjectDetail);
router.post("/subjects/:subjectId/revoke/:userId", revokeAccess);

module.exports = router;
