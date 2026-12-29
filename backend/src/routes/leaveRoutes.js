const express = require("express");
const authorizeRoles = require('../middleware/authorizeRoles');
const authenticate = require("../middleware/authMiddleware");
const {
  getLeaveTypes,
  createLeaveRequest,
  getEmployeeLeaveRequests,
  getEmployeeLeaveSnapshot,
  getManagerLeaveRequests,
  approveLeaveRequests,
  rejectLeaveRequests,
} = require("../controllers/leaveController");

const router = express.Router();

router.use(authenticate, authorizeRoles("employee", "manager"));

router.get("/types", getLeaveTypes);
router.get("/my-requests", getEmployeeLeaveRequests);
router.get("/my-snapshot", getEmployeeLeaveSnapshot);
router.post("/", createLeaveRequest);

router.get("/manager", authorizeRoles("manager"), getManagerLeaveRequests);
router.patch("/:requestId/approve", authorizeRoles("manager"), approveLeaveRequests);
router.patch("/:requestId/reject", authorizeRoles("manager"), rejectLeaveRequests);

module.exports = router;
