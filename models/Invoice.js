const mongoose = require("mongoose");
const InvoiceCounter = require("./InvoiceCounter");

const invoiceItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Consultation", "Room Rent", "Medicine", "X-ray", "Tests", "Other"],
      default: "Other",
    },
    description: { type: String, required: true, trim: true },
    qty: { type: Number, default: 1, min: 1 },
    price: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true, index: true },

    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },

    patientName: { type: String, required: true, trim: true },
    doctorName: { type: String, required: true, trim: true },

    invoiceDate: { type: Date, default: Date.now },

    items: { type: [invoiceItemSchema], default: [] },

    subtotalAmount: { type: Number, default: 0, min: 0 },
    gstPercent: { type: Number, default: 0, min: 0 },
    gstAmount: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },

    paidAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Unpaid", "Paid", "Partial"],
      default: "Unpaid",
    },
  },
  { timestamps: true }
);

invoiceSchema.pre("validate", function computeTotals() {
  const items = Array.isArray(this.items) ? this.items : [];

  const subtotal = items.reduce((sum, it) => {
    const qty = Math.max(0, Number(it.qty || 0));
    const price = Math.max(0, Number(it.price || 0));
    return sum + qty * price;
  }, 0);

  const gstPercent = Math.max(0, Number(this.gstPercent || 0));
  const discount = Math.max(0, Number(this.discountAmount || 0));
  const gstAmount = (subtotal * gstPercent) / 100;
  const total = Math.max(0, subtotal + gstAmount - discount);

  this.subtotalAmount = subtotal;
  this.gstAmount = gstAmount;
  this.totalAmount = total;

  let paid = Number(this.paidAmount || 0);
  if (Number.isNaN(paid) || paid < 0) paid = 0;
  if (paid > total) paid = total;
  this.paidAmount = paid;

  if (total === 0) {
    this.status = "Paid";
  } else if (paid === 0) {
    this.status = "Unpaid";
  } else if (paid >= total) {
    this.status = "Paid";
  } else {
    this.status = "Partial";
  }
});

invoiceSchema.pre("save", async function ensureInvoiceNumber() {
  if (this.invoiceNumber) return;

  const counter = await InvoiceCounter.findOneAndUpdate(
    { name: "invoice" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seq = Number(counter.seq || 0);
  this.invoiceNumber = `INV-${String(seq).padStart(6, "0")}`;
});

module.exports = mongoose.model("Invoice", invoiceSchema);
