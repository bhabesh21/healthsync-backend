const express = require("express");
const router = express.Router();

const { requireAuth, isAdmin } = require("../middleware/authMiddleware");
const { getAdminDashboardStats } = require("../controllers/dashboardController");

router.get("/stats", requireAuth, isAdmin, getAdminDashboardStats);

module.exports = router;
