const express = require("express");
const router = express.Router();

const userCtrl = require("../controllers/patientController");
const { requireAuth } = require("../middleware/authMiddleware");
const { isPatient } = require("../middleware/roleMiddleware");

router.post("/create", requireAuth, isPatient, userCtrl.createPatient);
router.get("/getall-patients", requireAuth, isPatient, userCtrl.getPatients);
router.put("/update/:id", requireAuth, isPatient, userCtrl.updatePatient);
router.delete("/delete/:id", requireAuth, isPatient, userCtrl.deletePatient);

module.exports = router;