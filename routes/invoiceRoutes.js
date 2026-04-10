const express = require("express");
const router = express.Router();
const {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  updatePaymentStatus,
  deleteInvoice,
} = require("../controllers/invoiceController");

router.post("/createInvoice", createInvoice);
router.get("/get-allinvoices", getInvoices);
router.get("/:id", getInvoiceById);
router.put("/update/:id", updateInvoice);
router.patch("/:id/payment", updatePaymentStatus);
router.delete("/:id", deleteInvoice);

module.exports = router;
