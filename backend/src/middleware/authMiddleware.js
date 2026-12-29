const jwt = require("jsonwebtoken");
const { UnauthorizedError } = require("./httpErrors");

const authenticateToken = (req, res, next) => {
try{
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.trim()) {
    throw new UnauthorizedError("Authentication required. Authorization header is missing.");
  }

  const token = authorization.trim().split(/\s+/)[1];

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not present.");
    throw new Error("Server authentication is not configured.");
  }

   try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") { //only 30 mins allotted 
      throw new UnauthorizedError("Auth token has expired.");
    }
     if (error.name === "JsonWebTokenError") { //Wrong token
    throw new UnauthorizedError("Invalid authentication token.");
  }

    throw error;
  }
  return next();
}catch(error){
  next(error);
}
};

module.exports = authenticateToken;

