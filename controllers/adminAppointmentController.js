const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

const normalizeBody = (body) => {
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch (_err) {
      return {};
    }
  }

  return body && typeof body === "object" ? body : {};
};

const getAppointmentInput = (req) => {
  const body = normalizeBody(req.body);

  return {
    body,
    patient: body.patient || body.patientId || body.user || body.userId,
    doctor: body.doctor || body.doctorId,
    date: body.date,
    time: body.time,
  };
};

// ================= CREATE =================
exports.createAppointmentAdmin = async (req, res) => {
  try { 
    const { body, patient, doctor, date, time } = getAppointmentInput(req);
    console.log("Request body:", body);

    // ✅ Validation
    if (!patient || !doctor || !date || !time) {  
      return res.status(400).json({                                           
        status: "error",
        message: "Patient, Doctor, Date and Time are required",
      });
    }

    const mongoose = require("mongoose");

    // ✅ Validate IDs
    if (!mongoose.Types.ObjectId.isValid(patient)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid Patient ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(doctor)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid Doctor ID",
      });
    }

    // ✅ Check Patient
    const patientExists = await Patient.findById(patient);
    if (!patientExists) {
      return res.status(404).json({
        status: "error",
        message: "Patient not found",
      });
    }

    // ✅ Check Doctor
    const doctorExists = await Doctor.findById(doctor);
    if (!doctorExists) {
      return res.status(404).json({
        status: "error",
        message: "Doctor not found",
      });
    }

    // ✅ Convert Date
    const appointmentDate = new Date(date);
    if (isNaN(appointmentDate)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid date format",
      });
    }

    // ✅ Create Appointment
    const appointment = await Appointment.create({
      patient,
      doctor,
      date: appointmentDate,
      time,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate("patient", "name")
      .populate("doctor", "name specialization");

    res.status(201).json({
      status: "success",
      message: "Appointment created successfully",
      data: populated,
    });
  } catch (error) {
    console.error("Create appointment error:", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// ================= GET ALL =================
exports.getAllAppointmentsAdmin = async (req, res) => { 
  try {
    const data = await Appointment.find()
      .populate({
        path: "patient",
        select: "name age gender phone disease address",
      }) 
      .populate("doctor", "name specialization")                
      .sort({ createdAt: -1 });                       

    res.json({
      status: "success",
      data,
    });
  } catch (error) {
    console.error("Get all appointments error:", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// ================= GET BY ID =================
exports.getAppointmentByIdAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const mongoose = require("mongoose");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid appointment ID format",
      });
    }

    const data = await Appointment.findById(id)
      .populate("patient", "name")
      .populate("doctor", "name specialization");

    if (!data) {
      return res.status(404).json({
        status: "error",
        message: "Appointment not found",
      });
    }

    res.json({
      status: "success",
      data,
    });
  } catch (error) {
    console.error("Get appointment by ID error:", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// ================= UPDATE =================
exports.updateAppointmentAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const mongoose = require("mongoose");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid appointment ID format",
      });
    }

    // Optional: convert date if provided
    if (req.body.date) {
      const d = new Date(req.body.date);
      if (isNaN(d)) {
        return res.status(400).json({
          status: "error",
          message: "Invalid date format",
        });
      }
      req.body.date = d;
    }

    const data = await Appointment.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("patient", "name")
      .populate("doctor", "name specialization");

    if (!data) {
      return res.status(404).json({
        status: "error",
        message: "Appointment not found",
      });
    }

    res.json({
      status: "success",
      message: "Appointment updated successfully",
      data,
    });
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// ================= DELETE =================
exports.deleteAppointmentAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const mongoose = require("mongoose");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid appointment ID format",
      });
    }

    const appointment = await Appointment.findByIdAndDelete(id);

    if (!appointment) {
      return res.status(404).json({
        status: "error",
        message: "Appointment not found",
      });
    }

    res.json({
      status: "success",
      message: "Appointment deleted successfully",
    });
  } catch (error) {
    console.error("Delete appointment error:", error);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};
