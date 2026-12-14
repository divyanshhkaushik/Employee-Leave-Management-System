const errorHandler = (error, req, res, next) => {
    console.error("Error", error);
    console.log("Error name:", error.name);
    console.log("Error message:", error.message);

    if (error.code === "23505") { //PostgreSQL error contraint for Duplicacy
      return res.status(409).json({
        success: false,
        message: "An employee with this ID or email already exists.",
      });
    }

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server error",
    });
};

module.exports = errorHandler;