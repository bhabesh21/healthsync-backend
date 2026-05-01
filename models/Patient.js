const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    age: Number,

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },

    phone: String,

    disease: String, 

    address: String, 

    // 🔥 VERY IMPORTANT (ADD THIS)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    history: [
      {
        appointmentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Appointment",
        },
        date: Date,
        doctorName: String,
        diagnosis: String,
        prescription: String,
        consultationNotes: String,
        invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
        followUpDate: Date,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Patient", patientSchema);