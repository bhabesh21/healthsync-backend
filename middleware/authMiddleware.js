const jwt = require("jsonwebtoken");

const extractToken = (req) => {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) {
    return null;
  }
  return token;
};

const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return jwt.verify(token, secret);
};

exports.requireAuth = (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ status: "error", message: "Unauthorized" });
    }

    const payload = verifyToken(token);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (_err) {
    res.status(401).json({ status: "error", message: "Unauthorized" });
  }
};

// Alias for requireAuth to match the import name
exports.auth = exports.requireAuth;

exports.isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ status: "error", message: "Admin access required" });
  }
  next();
};

exports.isPatient = (req, res, next) => {
  if (!req.user || req.user.role !== "patient") {
    return res.status(403).json({ status: "error", message: "Patient access required" });
  }
  next();
};
