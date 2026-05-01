const mongoose = require("mongoose");

const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Invoice = require("../models/Invoice");

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalDoctors, totalPatients, totalAppointments] = await Promise.all([
      Doctor.countDocuments({}),
      User.countDocuments({ role: "patient" }),
      Appointment.countDocuments({}),
    ]);

    res.json({
      status: "success",
      data: {
        totalDoctors,
        totalPatients,
        totalAppointments,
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

exports.getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalDoctors,
      totalPatients,
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
      rejectedAppointments,
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      partialInvoices,
      totalRevenue,
      pendingRevenue,
    ] = await Promise.all([
      Doctor.countDocuments({}),
      User.countDocuments({ role: "patient" }),
      Appointment.countDocuments({}),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "approved" }),
      Appointment.countDocuments({ status: "rejected" }),
      Invoice.countDocuments({}),
      Invoice.countDocuments({ status: "Paid" }),
      Invoice.countDocuments({ status: "Unpaid" }),
      Invoice.countDocuments({ status: "Partial" }),
      Invoice.aggregate([
        { $match: { status: "Paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Invoice.aggregate([
        { $match: { status: { $in: ["Unpaid", "Partial"] } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    ]);

    res.json({
      status: "success",
      data: {
        overview: {
          totalDoctors,
          totalPatients,
          totalAppointments,
          totalInvoices,
        },
        appointments: {
          total: totalAppointments,
          pending: pendingAppointments,
          approved: approvedAppointments,
          rejected: rejectedAppointments,
        },
        invoices: {
          total: totalInvoices,
          paid: paidInvoices,
          unpaid: unpaidInvoices,
          partial: partialInvoices,
        },
        revenue: {
          totalRevenue: totalRevenue[0]?.total || 0,
          pendingRevenue: pendingRevenue[0]?.total || 0,
        },
      },
    });
  } catch (error) {
    const message = error?.message || "Failed to fetch admin dashboard stats";
    const isMongoError =
      error instanceof mongoose.Error || error?.name === "MongoServerError";

    res.status(500).json({
      status: "error",
      message: isMongoError ? message : "Internal server error",
    });
  }
};