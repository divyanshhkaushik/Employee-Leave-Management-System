export class ApiError extends Error {
  constructor(statusCode, errorCode, message) {
    const errorMessage =
      typeof message === "string" && message.trim()
        ? message
        : "An unexpected error occurred.";

    super(errorMessage);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;

    Error.captureStackTrace?.(this, this.constructor);
  }
}

export default ApiError;