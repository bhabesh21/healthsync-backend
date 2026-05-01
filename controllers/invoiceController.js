const Invoice = require("../models/Invoice");
const {
  loadAppointmentForInvoice,
  populateInvoice,
  syncAppointmentInvoiceLink,
  validateItems,
} = require("./invoiceShared");

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await populateInvoice(
      Invoice.find().sort({ createdAt: -1 })
    );
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await populateInvoice(Invoice.findById(req.params.id));
    if (!invoice) return res.status(404).json({ message: "Not found" });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const body = req.body || {};
    if (body.paymentStatus && !body.status) body.status = body.paymentStatus;

    const itemsError =
      body.items !== undefined ? validateItems(body.items) : null;
    if (itemsError) {
      return res.status(400).json({ message: itemsError });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Not found" });

    const previousAppointmentId = invoice.appointmentId
      ? String(invoice.appointmentId)
      : "";

    let nextAppointment = null;
    if (body.appointmentId) {
      nextAppointment = await loadAppointmentForInvoice(body.appointmentId);
      if (!nextAppointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      if (
        nextAppointment.invoiceId &&
        String(nextAppointment.invoiceId) !== String(invoice._id)
      ) {
        return res.status(409).json({
          message: "This appointment already has an invoice",
        });
      }
    }

    Object.assign(invoice, body);

    if (nextAppointment) {
      invoice.appointmentId = nextAppointment._id;

      if (body.patientId === undefined || body.patientId === "") {
        invoice.patientId =
          nextAppointment.patient?._id || nextAppointment.patient || invoice.patientId;
      }
      if (body.doctorId === undefined || body.doctorId === "") {
        invoice.doctorId =
          nextAppointment.doctor?._id || nextAppointment.doctor || invoice.doctorId;
      }
      if (body.patientName === undefined || body.patientName === "") {
        invoice.patientName =
          nextAppointment.patient?.name || invoice.patientName;
      }
      if (body.doctorName === undefined || body.doctorName === "") {
        invoice.doctorName =
          nextAppointment.doctor?.name || invoice.doctorName;
      }
    }

    await invoice.save();

    const nextAppointmentId = invoice.appointmentId
      ? String(invoice.appointmentId)
      : "";

    if (previousAppointmentId && previousAppointmentId !== nextAppointmentId) {
      await syncAppointmentInvoiceLink(previousAppointmentId, null);
    }

    if (nextAppointmentId) {
      await syncAppointmentInvoiceLink(nextAppointmentId, invoice._id);
    }

    const populated = await populateInvoice(Invoice.findById(invoice._id));
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paidAmount, status } = req.body || {};

    const patch = {};
    if (paidAmount !== undefined) patch.paidAmount = paidAmount;
    if (status) patch.status = status;

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Not found" });

    Object.assign(invoice, patch);
    await invoice.save();

    const populated = await populateInvoice(Invoice.findById(invoice._id));
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: "Not found" });

    if (invoice.appointmentId) {
      await syncAppointmentInvoiceLink(invoice.appointmentId, null);
    }

    await invoice.deleteOne();
    res.json({ message: "Invoice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
