const jwt = require("jsonwebtoken");
const authService = require("../services/authServices");
const loginSchema = require("../schema/loginSchema");

const login = async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid login data.",
      errors: validation.error.flatten(),
    });
  }

  const { email, password } = validation.data;

  try {
    const user = await authService.login(email, password);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.is_active === false) {
      return res.status(403).json({
        success: false,
        message: "This employee account is inactive.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured.");
      return res.status(500).json({
        success: false,
        message: "Server authentication is not configured.",
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, employeeId: user.employee_id },
      process.env.JWT_SECRET,
      { expiresIn: "30m" }
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token, //token is returned here in form of JSON
      user,
    });
  } catch (error) {
    console.error("Login failed:", error);
    console.log("Error name:", error.name);
    console.log("Error message:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to sign in. Please try again.",
    });
  }
};

const getAuthenticatedUser = async (req, res) => {
  try {
    const user = await authService.getUserById(req.user.id);

    if (!user || user.is_active === false) {
      return res.status(401).json({
        success: false,
        message: "Authentication is no longer valid.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Failed to fetch authenticated user:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load authenticated user.",
    });
  }
};

const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

module.exports = {
  login,
  getAuthenticatedUser,
  logout,
};