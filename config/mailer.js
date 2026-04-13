exports.sendOtpEmail = async ({ to, name, otp }) => {
  console.log(`✅ OTP for ${to}: ${otp}`);

  return { delivery: "console" };
};