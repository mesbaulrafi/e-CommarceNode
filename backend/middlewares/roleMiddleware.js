const { verifyToken, TOKEN_TYPES } = require("../utils/token");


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


const adminMiddleware = authMiddleware(["admin"]);
const vendorMiddleware = authMiddleware(["vendor", "admin"]);
const userMiddleware = authMiddleware();

module.exports = {
  authMiddleware,
  adminMiddleware,
  vendorMiddleware,
  userMiddleware,
};
