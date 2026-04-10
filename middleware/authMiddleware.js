const jwt = require("jsonwebtoken");

exports.requireAuth = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");
    if (type !== "Bearer" || !token) {
      return res.status(401).json({ status: "error", message: "Unauthorized" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ status: "error", message: "JWT_SECRET is not set" });
    }

    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch (_err) {
    res.status(401).json({ status: "error", message: "Unauthorized" });
  }
};
