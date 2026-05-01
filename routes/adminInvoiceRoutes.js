const express = require("express");
const router = express.Router();

const ctrl = require("../controllers/adminInvoiceController");
const { requireAuth } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

router.post("/create", requireAuth, isAdmin, ctrl.createInvoiceAdmin);
router.get("/getAll", requireAuth, isAdmin, ctrl.getAllInvoicesAdmin);
router.get("/get/:id", requireAuth, isAdmin, ctrl.getInvoiceByIdAdmin);
router.put("/update/:id", requireAuth, isAdmin, ctrl.updateInvoiceAdmin);
router.patch("/:id/payment", requireAuth, isAdmin, ctrl.updatePaymentStatusAdmin);
router.delete("/delete/:id", requireAuth, isAdmin, ctrl.deleteInvoiceAdmin);

module.exports = router;
