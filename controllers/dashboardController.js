const mongoose = require("mongoose");

const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Invoice = require("../models/Invoice");

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const tryGetPaymentModel = () => {
  try {
    // Optional model (may not exist in this codebase)
    // eslint-disable-next-line global-require, import/no-unresolved
    return require("../models/Payment");
  } catch (_err) {
    return null;
  }
};

const sumRevenue = async () => {
  const Payment = tryGetPaymentModel();
  if (Payment) {
    const schemaPaths = Payment?.schema?.paths || {};
    const candidates = ["amount", "paidAmount", "totalAmount"];
    const amountField = candidates.find((f) => Boolean(schemaPaths[f]));

    if (amountField) {
      const res = await Payment.aggregate([
        { $group: { _id: null, total: { $sum: `$${amountField}` } } },
      ]);
      return Number(res?.[0]?.total || 0);
    }

    // Unknown schema: don't guess fields.
    return 0;
  }

  // Fallback: treat paid invoice amounts as realized revenue.
  const res = await Invoice.aggregate([
    { $group: { _id: null, total: { $sum: "$paidAmount" } } },
  ]);
  return Number(res?.[0]?.total || 0);
};

exports.getDashboardStats = async (req, res) => { 
  try {
    const { start, end } = getTodayRange();

    const [
      totalDoctors,
      totalPatients,
      totalAppointmentsToday,
      totalRevenue,
    ] = await Promise.all([
      Doctor.countDocuments({}),
      Patient.countDocuments({}),
      Appointment.countDocuments({
        appointmentDate: { $gte: start, $lt: end },
      }),
      sumRevenue(),
    ]);

    res.json({
      status: "success",
      data: {
        totalDoctors,
        totalPatients,
        totalAppointmentsToday,
        totalRevenue,
      },
    });
  } catch (error) {
    const message = error?.message || "Failed to fetch dashboard stats";
    const isMongoError =
      error instanceof mongoose.Error || error?.name === "MongoServerError";

    res.status(500).json({
      status: "error",
      message: isMongoError ? message : "Internal server error",
    });
  }
};

