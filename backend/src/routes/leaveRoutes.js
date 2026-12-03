const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const { getLeaveTypes, createLeaveRequest } = require("../controllers/leaveController");

const router = express.Router();

router.use(authenticate);
router.get("/types", getLeaveTypes);
router.post("/", createLeaveRequest);

module.exports = router;
