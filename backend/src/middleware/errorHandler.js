const errorHandler = (error, req, res, next) => {
  console.error(error);

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500
      ? "Internal server error"
      : error.message,
    code: error.code,
    errors: error.details,
  });
};
//validations.js detects invalid data.
//AppError creates an error with status.
//The controller catches the error and calls next(error).
//errorHandler.js sends the error response.

module.exports = errorHandler;