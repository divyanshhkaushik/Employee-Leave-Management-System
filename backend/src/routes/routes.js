const express = require("express");
const pool = require("../config/db");

const authRoutes = require("./authRoutes");
const adminRoutes = require("./adminRoutes");
const leaveRoutes = require("./leaveRoutes");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT version()");
    res.send(result.rows[0].version);
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).send("Database connection failed");
  }
});

router.use("/api/auth", authRoutes);
router.use("/api/admin", adminRoutes);
router.use("/api/leave-requests", leaveRoutes);

module.exports = router;
