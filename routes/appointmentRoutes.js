const express = require("express");
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

router.post("/createAppointment", createAppointment);
router.get("/get-allappointments", getAppointments);
router.get("/:id", getAppointmentById);
router.put("/update/:id", updateAppointment);
router.delete("/:id", deleteAppointment);

module.exports = router;

