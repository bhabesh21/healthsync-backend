const nodemailer = require("nodemailer");

exports.sendOtpEmail = async ({ to, name, otp }) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER, // 👈 Gmail
        pass: process.env.SMTP_PASS, // 👈 App Password
      },
    });

    const mailOptions = {
      from: `"HealthSync" <${process.env.SMTP_USER}>`,
      to,
      subject: "Your OTP Code",
      html: `
        <h2>Hello ${name || "User"},</h2>
        <p>Your OTP is:</p>
        <h1 style="color:blue">${otp}</h1>
        <p>This OTP is valid for 10 minutes.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

  } catch (error) {
    console.error("❌ Email send error:", error.message);
  }
};