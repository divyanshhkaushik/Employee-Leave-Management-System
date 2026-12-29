const { ForbiddenError } = require('./httpErrors');

 const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    const role = String(req.user?.role || "").trim().toLowerCase();
    const allowed = allowedRoles.map((item) => item.trim().toLowerCase());

    if(!allowed.includes(role)){
        return next(new ForbiddenError("You do not have permission to access this resource."));
    }
    return next();
 };

 module.exports = authorizeRoles;