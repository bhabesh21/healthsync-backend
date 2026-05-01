const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    // ONLY PATIENT (main entity)
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    // DOCTOR
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    date: { type: Date, required: true },
    time: { type: String, required: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    diagnosis: String,
    prescription: String,
    consultationNotes: String,
    followUpDate: Date,

    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
  },
  { timestamps: true }
);

appointmentSchema.virtual("appointmentDate").get(function () {
  return this.date;
});

appointmentSchema.virtual("patientName").get(function () {
  return this.patient?.name || "";
});

appointmentSchema.virtual("doctorName").get(function () {
  return this.doctor?.name || "";
});

appointmentSchema.set("toJSON", { virtuals: true });
appointmentSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
