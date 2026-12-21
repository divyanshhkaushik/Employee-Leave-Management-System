const AppError = require("./AppError");

class BadRequestError extends AppError {
  constructor(message, details = null) {
    super(400, "BAD_REQUEST", message, details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message) {
    super(401, "UNAUTHORIZED", message);
  }
}

class ForbiddenError extends AppError {
  constructor(message) {
    super(403, "FORBIDDEN", message);
  }
}

class NotFoundError extends AppError {
  constructor(message) {
    super(404, "NOT_FOUND", message);
  }
}

class ConflictError extends AppError {
  constructor(message) {
    super(409, "CONFLICT", message);
  }
}

module.exports = {BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError,};