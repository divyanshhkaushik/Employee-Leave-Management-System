const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const {
  login,
  getAuthenticatedUser,
  logout,
} = require("../controllers/authController");

router.post("/login", login);
router.get("/me", authenticate, getAuthenticatedUser);
router.post("/logout", authenticate, logout);

module.exports = router;