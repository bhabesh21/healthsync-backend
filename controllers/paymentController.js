const Stripe = require("stripe");
const Invoice = require("../models/Invoice");

const getStripe = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  return new Stripe(key);
};

exports.createInvoicePaymentIntent = async (req, res) => {
  try {
    const { invoiceId } = req.body || {};
    if (!invoiceId) {
      return res.status(400).json({ message: "invoiceId is required" });
    }

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    const total = Number(invoice.totalAmount || 0);
    const paid = Number(invoice.paidAmount || 0);
    const due = Math.max(0, total - paid);
    if (due <= 0) {
      return res.status(400).json({ message: "Invoice already paid" });
    }

    const amount = Math.round(due * 100); // INR -> paise
    const stripe = getStripe();

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "inr",
      automatic_payment_methods: { enabled: true },
      metadata: {
        invoiceId: String(invoice._id),
        invoiceNumber: invoice.invoiceNumber || "",
        appointmentId: invoice.appointmentId ? String(invoice.appointmentId) : "",
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      amount,
      currency: paymentIntent.currency,
      invoiceId: String(invoice._id),
    });
  } catch (error) {
    console.error("createInvoicePaymentIntent failed", error);
    res.status(500).json({ message: error.message });
  }
};

exports.stripeWebhook = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(500).json({ message: "STRIPE_WEBHOOK_SECRET is not set" });
  }

  let event;
  try {
    const stripe = getStripe();
    const sig = req.headers["stripe-signature"];
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const pi = event.data.object;
      const invoiceId = pi?.metadata?.invoiceId;
      if (invoiceId) {
        const invoice = await Invoice.findById(invoiceId);
        if (invoice) {
          // Pay full remaining due (idempotent)
          invoice.paidAmount = Number(invoice.totalAmount || 0);
          await invoice.save();
        }
      }
    }
  } catch (err) {
    console.error("Stripe webhook handling failed", err);
    return res.status(500).json({ message: "Webhook handler error" });
  }

  res.json({ received: true });
};

