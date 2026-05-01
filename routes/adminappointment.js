const express = require("express");
const router = express.Router();

const ctrl = require("../controllers/adminAppointmentController");
const { requireAuth } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

router.post("/create", requireAuth, isAdmin, ctrl.createAppointmentAdmin);
router.get("/getAll", requireAuth, isAdmin, ctrl.getAllAppointmentsAdmin);
router.get("/get/:id", requireAuth, isAdmin, ctrl.getAppointmentByIdAdmin);
router.put("/update/:id", requireAuth, isAdmin, ctrl.updateAppointmentAdmin);
router.delete("/delete/:id", requireAuth, isAdmin, ctrl.deleteAppointmentAdmin);

module.exports = router;