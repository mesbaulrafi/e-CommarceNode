const { verifyToken, TOKEN_TYPES } = require("../utils/token");

// Crash-safe authentication/authorization middleware factory.
// - 401 when the Authorization header is missing or the token is invalid/expired
// - 403 when the token is valid but the user's role is not allowed
const authMiddleware = (roles = []) => {
  return async (req, res, next) => {
    const authorizationHeader = req.headers.authorization;

    if (
      !authorizationHeader ||
      typeof authorizationHeader !== "string" ||
      !authorizationHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message: "You are not logged in",
      });
    }

    const token = authorizationHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "You are not logged in",
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token, TOKEN_TYPES.ACCESS);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    req.user = decoded;

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    return next();
  };
};

// Backward-compatible aliases so existing imports keep working.
const adminMiddleware = authMiddleware(["admin"]);
const vendorMiddleware = authMiddleware(["vendor", "admin"]);
const userMiddleware = authMiddleware();

module.exports = {
  authMiddleware,
  adminMiddleware,
  vendorMiddleware,
  userMiddleware,
};
