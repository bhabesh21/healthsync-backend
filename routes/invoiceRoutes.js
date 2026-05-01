const express = require("express");
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  updateInvoice,
  updatePaymentStatus,
  deleteInvoice,
} = require("../controllers/invoiceController");
const { createInvoiceAdmin } = require("../controllers/adminInvoiceController");

router.post("/createInvoice", createInvoiceAdmin);
router.get("/get-allinvoices", getInvoices);
router.get("/:id", getInvoiceById);
router.put("/update/:id", updateInvoice);
router.patch("/:id/payment", updatePaymentStatus);
router.delete("/:id", deleteInvoice);

module.exports = router;
