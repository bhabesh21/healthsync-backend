const Patient = require("../models/Patient");

// CREATE (User register patient profile)
exports.createPatient = async (req, res) => {
  try {
    const patient = await Patient.create({
      ...req.body,
      userId: req.user.id   // link with logged-in user
    });

    res.status(201).json({
      status: "success",
      data: { patient }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL PATIENTS (for the logged-in patient)
exports.getPatients = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });

    res.json({
      status: "success",
      data: { patient }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE OWN PROFILE
exports.updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      { userId: req.user.id },
      req.body,
      { new: true }
    );

    res.json({
      status: "success",
      data: { patient }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE OWN PROFILE
exports.deletePatient = async (req, res) => {
  try {
    await Patient.findOneAndDelete({ userId: req.user.id });

    res.json({ 
      status: "success",
      message: "Account deleted" 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};