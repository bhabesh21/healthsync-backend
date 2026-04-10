const express = require("express");
const router = express.Router();
const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} = require("../controllers/patientController");

router.post("/createPatient", createPatient);
router.get("/get-allpatients", getPatients);
router.get("/:id", getPatientById);
router.put("/update/:id", updatePatient);
router.delete("/:id", deletePatient);
module.exports = router;