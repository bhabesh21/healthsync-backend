const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Invoice = require("../models/Invoice");

// Create Appointment
exports.createAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.create(req.body);
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ appointmentDate: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Appointment
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Appointment
exports.updateAppointment = async (req, res) => {
  try {
    const prev = await Appointment.findById(req.params.id);
    if (!prev) return res.status(404).json({ message: "Not found" });

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    let invoice = null;

    // When Completed: generate invoice (once) + write to patient history
    if (appointment.status === "Completed") {
      if (!appointment.invoiceId) {
        let consultationFee = 0;
        if (appointment.doctorId) {
          const doc = await Doctor.findById(appointment.doctorId);
          consultationFee = Number(doc?.fees) || 0;
        }

        const items = [
          {
            type: "Consultation",
            description: "Consultation",
            qty: 1,
            price: consultationFee,
          },
        ];
        invoice = await Invoice.create({
          appointmentId: appointment._id,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          patientName: appointment.patientName,
          doctorName: appointment.doctorName,
          items,
          gstPercent: 0,
          discountAmount: 0,
          paidAmount: 0,
        });

        appointment.invoiceId = invoice._id;
        await appointment.save();
      }

      const patient = appointment.patientId
        ? await Patient.findById(appointment.patientId)
        : await Patient.findOne({ name: appointment.patientName });

      if (patient) {
        const entry = {
          appointmentId: appointment._id,
          date: appointment.appointmentDate,
          doctorName: appointment.doctorName,
          diagnosis: appointment.diagnosis,
          prescription: appointment.prescription,
          consultationNotes: appointment.consultationNotes,
          invoiceId: appointment.invoiceId,
          followUpDate: appointment.followUpDate,
        };

        const idx = (patient.history || []).findIndex(
          (h) => String(h.appointmentId) === String(appointment._id)
        );
        if (idx >= 0) {
          const existing = patient.history[idx]?.toObject
            ? patient.history[idx].toObject()
            : patient.history[idx];
          patient.history[idx] = { ...existing, ...entry };
        } else {
          patient.history = patient.history || [];
          patient.history.push(entry);
        }

        await patient.save();
      }
    }

    // If status changed away from Completed, keep invoice/history as-is (no deletes)
    res.json({ appointment, invoice, previousStatus: prev.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Appointment
exports.deleteAppointment = async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: "Appointment deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
