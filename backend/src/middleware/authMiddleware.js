const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.trim()) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Authorization header is missing.",
    });
  }

  const parts = authorization.trim().split(/\s+/);
  const token = parts[1];

  if (
    parts.length !== 2 ||
    parts[0].toLowerCase() !== "bearer" ||
    !token ||
    token === "null" ||
    token === "undefined"
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid Authorization header format.",
    });
  }

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not present.");
    return res.status(500).json({
      success: false,
      message: "Server authentication is not configured.",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Auth token has expired.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Authentication token is invalid.",
    });
  }
};

module.exports = authenticateToken;
