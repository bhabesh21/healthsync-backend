const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

const populateInvoice = (query) =>
  query
    .populate("patientId", "name age gender phone")
    .populate("doctorId", "name specialization fees")
    .populate({
      path: "appointmentId",
      select: "date time status invoiceId patient doctor",
      populate: [
        { path: "patient", select: "name age gender phone" },
        { path: "doctor", select: "name specialization fees" },
      ],
    });

const loadAppointmentForInvoice = (appointmentId) => {
  if (!appointmentId) return null;

  return Appointment.findById(appointmentId)
    .populate("patient", "name age gender phone")
    .populate("doctor", "name specialization fees");
};

const syncAppointmentInvoiceLink = async (appointmentId, invoiceId) => {
  if (!appointmentId) return;

  if (invoiceId) {
    await Appointment.findByIdAndUpdate(appointmentId, { invoiceId });
    return;
  }

  await Appointment.findByIdAndUpdate(appointmentId, { $unset: { invoiceId: 1 } });
};

const validateItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return "At least one item is required";
  }

  for (const it of items) {
    if (!it.description || String(it.description).trim() === "") {
      return "Item description is required";
    }
    if (Number(it.qty || 0) <= 0) {
      return "Item qty must be >= 1";
    }
    if (Number(it.price || 0) < 0) {
      return "Item price must be >= 0";
    }
  }

  return null;
};

const ensureInvoiceNames = async ({ body, appointment }) => {
  let patientId = body.patientId;
  let doctorId = body.doctorId;
  let patientName = body.patientName;
  let doctorName = body.doctorName;

  if (appointment) {
    patientId = patientId || appointment.patient?._id || appointment.patient;
    doctorId = doctorId || appointment.doctor?._id || appointment.doctor;
    patientName = patientName || appointment.patient?.name || "";
    doctorName = doctorName || appointment.doctor?.name || "";
  }

  if (patientId && !patientName) {
    const patient = await Patient.findById(patientId);
    patientName = patient?.name || "";
  }

  if (doctorId && !doctorName) {
    const doctor = await Doctor.findById(doctorId);
    doctorName = doctor?.name || "";
  }

  return { patientId, doctorId, patientName, doctorName };
};

module.exports = {
  ensureInvoiceNames,
  loadAppointmentForInvoice,
  populateInvoice,
  syncAppointmentInvoiceLink,
  validateItems,
};
