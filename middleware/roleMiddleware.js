/**
 * Role-based access control middleware
 */

// ================= ADMIN =================
exports.isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        status: "error",
        message: "Admin access required",
      });
    }

    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};


// ================= PATIENT =================
exports.isPatient = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
    }

    if (req.user.role !== "patient") {
      return res.status(403).json({
        status: "error",
        message: "Patient access required",
      });
    }

    next();
  } catch (error) {
    console.error("Patient middleware error:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};


// ================= OWNER OR ADMIN =================
exports.isOwnerOrAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
    }

    // Admin full access
    if (req.user.role === "admin") {
      return next();
    }

    // Patient → only own data
    const resourceUserId = req.params.userId || req.params.id;

    if (req.user.id !== resourceUserId) {
      return res.status(403).json({
        status: "error",
        message: "Access denied: You can only access your own data",
      });
    }

    next();
  } catch (error) {
    console.error("Owner/Admin middleware error:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};