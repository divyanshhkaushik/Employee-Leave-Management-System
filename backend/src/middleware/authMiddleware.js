const jwt = require("jsonwebtoken");
const authServices = require('../services/authServices');
const { UnauthorizedError } = require("./httpErrors");

const authenticateToken = async (req, res, next) => {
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
 let claims;
   try {
    claims = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (
      error.name === "TokenExpiredError"||
      error.name === "JsonWebTokenError") //wrong token
    {
      throw new UnauthorizedError("Auth token has expired or Invalid.");
    }
    throw error;
  }

  if(!claims || typeof claims!=="object" || !claims.id) {
    throw new UnauthorizedError("Invalid token");
  }

  const user = await authServices.getUserById(claims.id);

  if(!user || user.is_active!== true){
    throw new UnauthorizedError("Account is Inactive or doesn't exists.");
  }

  req.user = {
    id: user.id,
    role: String(user.role || "").trim().toLocaleLowerCase(),
    employeeId: user.employee_id,
  }; // to ensure that if role changed by admin in between the JWT, the next call updates it
  //and restrict the user.

  return next();
}catch(error){
  next(error);
}
};

module.exports = authenticateToken;

