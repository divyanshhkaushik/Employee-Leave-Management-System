const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const {
  getLeaveTypes,
  createLeaveRequest,
  getEmployeeLeaveRequests,
  getManagerLeaveRequests,
  approveLeaveRequests,
  rejectLeaveRequests,
} = require("../controllers/leaveController");

const router = express.Router();

router.use(authenticate);
router.get("/types", getLeaveTypes);
router.get("/my-requests", getEmployeeLeaveRequests);
router.get("/manager", getManagerLeaveRequests);
router.post("/", createLeaveRequest);
router.patch("/:requestId/approve", approveLeaveRequests);
router.patch("/:requestId/reject", rejectLeaveRequests);

module.exports = router;
