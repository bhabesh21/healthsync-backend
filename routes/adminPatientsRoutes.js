const express = require("express");
const router = express.Router();

// Controllers
const adminCtrl = require("../controllers/adminPatientController");

// Middleware
const { requireAuth } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");


// ================= ADMIN PATIENT ROUTES =================

// ✅ CREATE
router.post(
  "/create",
  requireAuth,
  isAdmin,
  adminCtrl.createPatientAdmin
);

// ✅ GET ALL
router.get(
  "/getAll",
  requireAuth,
  isAdmin,
  adminCtrl.getAllPatientsAdmin
);

// ✅ GET BY ID
router.get(
  "/get/:id",
  requireAuth,
  isAdmin,
  adminCtrl.getPatientByIdAdmin
);

// ✅ UPDATE
router.put(
  "/update/:id",
  requireAuth,
  isAdmin,
  adminCtrl.updatePatientAdmin
);

// ✅ DELETE
router.delete(
  "/delete/:id",
  requireAuth,
  isAdmin,
  adminCtrl.deletePatientAdmin
);

module.exports = router;