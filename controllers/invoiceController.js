const Invoice = require("../models/Invoice");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("patientId", "name age gender phone")
      .populate("doctorId", "name specialization fees")
      .populate("appointmentId", "appointmentDate status")
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate("patientId", "name age gender phone")
      .populate("doctorId", "name specialization fees")
      .populate("appointmentId", "appointmentDate status");
    if (!invoice) return res.status(404).json({ message: "Not found" });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createInvoice = async (req, res) => {
  try {
    const body = req.body || {};
    if (body.paymentStatus && !body.status) body.status = body.paymentStatus;
    if (!body.appointmentId) {
      return res.status(400).json({ message: "appointmentId is required" });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ message: "At least one item is required" });
    }
    for (const it of body.items) {
      if (!it.description || String(it.description).trim() === "") {
        return res.status(400).json({ message: "Item description is required" });
      }
      if (Number(it.qty || 0) <= 0) {
        return res.status(400).json({ message: "Item qty must be >= 1" });
      }
      if (Number(it.price || 0) < 0) {
        return res.status(400).json({ message: "Item price must be >= 0" });
      }
    }

    let patientName = body.patientName;
    let doctorName = body.doctorName;
    let patientId = body.patientId;
    let doctorId = body.doctorId;

    if (body.appointmentId) {
      const appt = await Appointment.findById(body.appointmentId);
      if (appt) {
        patientName = patientName || appt.patientName;
        doctorName = doctorName || appt.doctorName;
        patientId = patientId || appt.patientId;
        doctorId = doctorId || appt.doctorId;
      }
    }

    if (patientId && !patientName) {
      const p = await Patient.findById(patientId);
      patientName = p?.name;
    }
    if (doctorId && !doctorName) {
      const d = await Doctor.findById(doctorId);
      doctorName = d?.name;
    }

    const invoice = await Invoice.create({
      ...body,
      patientId,
      doctorId,
      patientName,
      doctorName,
    });
    const populated = await Invoice.findById(invoice._id)
      .populate("patientId", "name age gender phone")
      .populate("doctorId", "name specialization fees")
      .populate("appointmentId", "appointmentDate status");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const body = req.body || {};
    if (body.paymentStatus && !body.status) body.status = body.paymentStatus;
    if (body.items !== undefined) {
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return res
          .status(400)
          .json({ message: "At least one item is required" });
      }
      for (const it of body.items) {
        if (!it.description || String(it.description).trim() === "") {
          return res
            .status(400)
            .json({ message: "Item description is required" });
        }
        if (Number(it.qty || 0) <= 0) {
          return res.status(400).json({ message: "Item qty must be >= 1" });
        }
        if (Number(it.price || 0) < 0) {
          return res.status(400).json({ message: "Item price must be >= 0" });
        }
      }
    }
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    })
      .populate("patientId", "name age gender phone")
      .populate("doctorId", "name specialization fees")
      .populate("appointmentId", "appointmentDate status");
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paidAmount, status } = req.body || {};

    const patch = {};
    if (paidAmount !== undefined) patch.paidAmount = paidAmount;
    if (status) patch.status = status; // will be normalized by schema pre-validate on save

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Not found" });

    Object.assign(invoice, patch);
    await invoice.save();

    const populated = await Invoice.findById(invoice._id)
      .populate("patientId", "name age gender phone")
      .populate("doctorId", "name specialization fees")
      .populate("appointmentId", "appointmentDate status");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    await Invoice.findByIdAndDelete(req.params.id);
    res.json({ message: "Invoice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
