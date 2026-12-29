const { ConflictError } = require("./httpErrors");

const errorHandler = (error, req, res, next) => {
  console.error(error);

    const normalizedError =
    error.code === "23505" && error.constraint === "users_email_key"
      ? new ConflictError("An account with this email already exists.")
    : error;

  const statusCode = normalizedError.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? "Internal server error"
      : normalizedError.message,
    code: normalizedError.code,
    errors: normalizedError.details,
  });
};
//validations.js detects invalid data.
//AppError creates an error with status.
//The controller catches the error and calls next(error).
//errorHandler.js sends the error response.

module.exports = errorHandler;