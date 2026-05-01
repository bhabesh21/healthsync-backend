const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { stripeWebhook } = require("./controllers/paymentController");

dotenv.config();
connectDB();

const app = express();

app.use(cors());

// Stripe webhook needs the raw body for signature verification.
app.post( 
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

app.use(express.json());

app.use("/api/doctors", require("./routes/doctorRoutes"));
app.use("/api/patients", require("./routes/patientRoutes"));  
app.use("/api/admin/patients", require("./routes/adminPatientsRoutes")); 
// app.use("/api/user/appointments", require("./routes/user-appointmentRoutes"));
app.use("/api/admin/appointments", require("./routes/adminappointment"));
app.use("/api/admin/invoices", require("./routes/adminInvoiceRoutes"));
app.use("/api/invoices", require("./routes/invoiceRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/admin/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin/auth", require("./routes/adminAuthRoutes")); 
app.listen(process.env.PORT, () => {  
     console.log(`Server running on port ${process.env.PORT}`);
});           
