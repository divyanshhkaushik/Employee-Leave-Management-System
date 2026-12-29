const { z } = require("zod");

const addEmployeeSchema = z.object({
  employeeName: z.string().trim().min(2),
  employeeId: z.string().trim().min(1),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(["employee", "manager", "admin"]),
  managerId: z.string().trim().optional(),
  isActive: z.boolean().default(true),
});

const updateEmployeeStatusSchema = z.object({
  isActive: z.boolean()
});

module.exports = { addEmployeeSchema, updateEmployeeStatusSchema };
