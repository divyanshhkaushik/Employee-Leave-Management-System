jest.mock("../services/authServices", () => ({
  login: jest.fn(),
  getUserById: jest.fn(),
}));

const authService = require("../services/authServices");
const {
  login,
  getAuthenticatedUser,
} = require("./authController");

test("passes login service errors to middleware", async () => {
  authService.login.mockRejectedValue(new Error("Database unavailable"));

  const req = {
    body: {
      email: "employee@example.com",
      password: "password123",
    },
  };

  const res = {};
  const next = jest.fn();

  await login(req, res, next);

  expect(authService.login).toHaveBeenCalledWith(
    "employee@example.com",
    "password123"
  );
  expect(next).toHaveBeenCalledWith(expect.objectContaining({
    message: "Database unavailable",
  }));
});

test("passes getUserById errors to middleware", async () => {
  authService.getUserById.mockRejectedValue(new Error("Database unavailable"));

  const req = {
    user: {
      id: 1,
    },
  };

  const res = {};
  const next = jest.fn();

  await getAuthenticatedUser(req, res, next);

  expect(authService.getUserById).toHaveBeenCalledWith(1);
  expect(next).toHaveBeenCalledWith(expect.objectContaining({
    message: "Database unavailable",
  }));
});