const Patient = require("../models/Patient");

// ✅ CREATE PATIENT (Admin)
exports.createPatientAdmin = async (req, res) => {
  try {
    const patient = await Patient.create(req.body);

    res.status(201).json({
      status: "success",
      message: "Patient created successfully",
      data: { patient }
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Failed to create patient",
      error: error.message
    });
  }
};

// ✅ GET ALL
exports.getAllPatientsAdmin = async (req, res) => {
  const patients = await Patient.find().sort({ createdAt: -1 });
  res.json({ patients });
};

// ✅ GET BY ID
exports.getPatientByIdAdmin = async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  res.json({ patient });
};

// ✅ UPDATE
exports.updatePatientAdmin = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      status: "success",
      message: "Patient updated",
      data: { patient }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ DELETE
exports.deletePatientAdmin = async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);

    res.json({
      status: "success",
      message: "Patient deleted"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};