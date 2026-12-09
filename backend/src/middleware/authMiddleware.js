const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.trim()) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Authorization header is missing.",
    });
  }

  const token = authorization.trim().split(/\s+/)[1];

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
    if (error.name === "TokenExpiredError") { //only 30 mins allotted 
      return res.status(401).json({
        success: false,
        message: "Auth token has expired.",
      });
    }

    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = authenticateToken;

