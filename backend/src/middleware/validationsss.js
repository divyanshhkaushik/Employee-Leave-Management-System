const { BadRequestError } = require("./httpErrors");
//for all the incoming data validation
const validateRequest = (schema, data, message) => {
  const validation = schema.safeParse(data);

  if (!validation.success) {
    throw new BadRequestError(
    message || validation.error.issues[0]?.message || "Invalid input.",
    validation.error.flatten()
    
  );
  }  
  return validation.data;
};

module.exports = validateRequest;
