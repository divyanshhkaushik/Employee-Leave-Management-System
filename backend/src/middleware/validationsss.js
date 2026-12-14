const AppError = require("./AppError");

const validateRequest = (schema, data, message) => {
  const validation = schema.safeParse(data);

  if (!validation.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      message || validation.error.issues[0]?.message || "Invalid input.",
      validation.error.flatten()
    );
  }

  return validation.data;
};

module.exports = validateRequest;
