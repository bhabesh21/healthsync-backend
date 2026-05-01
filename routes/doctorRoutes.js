const express = require("express");
const router = express.Router();

const {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

// Middleware
const { requireAuth } = require("../middleware/authMiddleware");
const { isAdmin, isPatient } = require("../middleware/roleMiddleware");


// ================= ADMIN ROUTES (FULL CRUD) =================

// ➕ Create Doctor
router.post("/admin/create-doctor", requireAuth, isAdmin, createDoctor);

// 📄 Get All Doctors (admin view)
router.get("/admin/doctors", requireAuth, isAdmin, getDoctors);

// ✏️ Update Doctor
router.put("/admin/update-doctor/:id", requireAuth, isAdmin, updateDoctor);

// ❌ Delete Doctor
router.delete("/admin/delete-doctor/:id", requireAuth, isAdmin, deleteDoctor);


// ================= PATIENT ROUTES (READ ONLY) =================

// 📄 Get Doctors (user/patient view only)
router.get("/user/doctors", requireAuth, isPatient, getDoctors);


module.exports = router;