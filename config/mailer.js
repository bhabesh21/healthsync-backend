const getNodemailer = () => {
  try {
    // Optional dependency: install via `npm i nodemailer`
    // eslint-disable-next-line global-require, import/no-unresolved
    return require("nodemailer");
  } catch (_err) {
    return null;
  }
};

const getSmtpConfig = () => ({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.SMTP_FROM || process.env.SMTP_USER,
});

const isSmtpConfigured = (cfg) =>
  Boolean(cfg.host && cfg.port && cfg.user && cfg.pass && cfg.from);

exports.sendOtpEmail = async ({ to, name, otp }) => {
  const cfg = getSmtpConfig();
  const nodemailer = getNodemailer();

  if (nodemailer && isSmtpConfigured(cfg)) {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: { user: cfg.user, pass: cfg.pass },
    });

    await transporter.sendMail({
      from: cfg.from,
      to,
      subject: "Your HealthSync OTP Verification Code",
      text: `Hi${name ? ` ${name}` : ""},\n\nYour OTP is: ${otp}\n\nThis code expires in 10 minutes.\n\n- HealthSync`,
    });

    return { delivery: "email" };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SMTP is not configured (or nodemailer not installed). Cannot send OTP."
    );
  }

  // Dev fallback: log OTP to server console.
  console.log(`[DEV] OTP for ${to}: ${otp}`);
  return { delivery: "console" };
};

