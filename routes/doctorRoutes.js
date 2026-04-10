const express = require("express");
const router = express.Router();
const {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

router.get("/get-doctors", getDoctors);
router.post("/create-doctor", createDoctor);
router.put("/:id", updateDoctor);
router.delete("/:id", deleteDoctor);

module.exports = router;