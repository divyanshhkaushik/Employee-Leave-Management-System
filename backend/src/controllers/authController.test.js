jest.mock("../services/authServices", () => ({
  login: jest.fn(),
  getUserById: jest.fn(),
}));

const authService = require("../services/authServices");
const {
  login,
  getAuthenticatedUser,
} = require("./authController");

test("returns 500 when login service throws", async () => {
  authService.login.mockRejectedValue(
    new Error("Database unavailable")
  );

  const req = {
    body: {
      email: "employee@example.com",
      password: "password123",
    },
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  await login(req, res);

  expect(authService.login).toHaveBeenCalledWith(
    "employee@example.com",
    "password123"
  );
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    success: false,
    message: "Database unavailable",
  });
});

test("returns 500 when getUserById throws", async () => {
  authService.getUserById.mockRejectedValue(
    new Error("Database unavailable")
  );

  const req = {
    user: {
      id: 1,
    },
  };

  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  await getAuthenticatedUser(req, res);

  expect(authService.getUserById).toHaveBeenCalledWith(1);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({
    success: false,
    message: "Database unavailable",
  });
});