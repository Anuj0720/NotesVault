const express = require("express");
const { protect, requireAdmin } = require("../middleware/auth.middleware");
const {
  getAdminStats,
  listAllRequests,
  approveRequest,
  rejectRequest,
} = require("../controllers/accessRequest.controller");

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/stats", getAdminStats);
router.get("/requests", listAllRequests);
router.post("/requests/:requestId/approve", approveRequest);
router.post("/requests/:requestId/reject", rejectRequest);

module.exports = router;
