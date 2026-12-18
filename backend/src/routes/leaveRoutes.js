const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const {
  getLeaveTypes,
  createLeaveRequest,
  getEmployeeLeaveRequests,
  getManagerLeaveRequests,
} = require("../controllers/leaveController");

const router = express.Router();

router.use(authenticate);
router.get("/types", getLeaveTypes);
router.get("/my-requests", getEmployeeLeaveRequests);
router.get("/manager", getManagerLeaveRequests);
router.post("/", createLeaveRequest);

module.exports = router;
