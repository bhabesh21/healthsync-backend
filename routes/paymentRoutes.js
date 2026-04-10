const express = require("express");
const router = express.Router();
const { createInvoicePaymentIntent } = require("../controllers/paymentController");

router.post("/create-intent", createInvoicePaymentIntent);

module.exports = router;

