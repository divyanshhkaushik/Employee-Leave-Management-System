const { z } = require("zod");

const dateSchema = z.iso.date().refine((date) => !date.startsWith("0000-"), {
  message: "Select a valid date.",
});

const leaveRequestSchema = z.object({
  leaveTypeId: z.number().int().positive().max(2147483647),
  startDate: dateSchema,
  endDate: dateSchema,
  dayDetails: z.array(z.object({
    date: dateSchema,
    type: z.enum(["full", "morning", "afternoon"]),
  })).min(1),
  comment: z.string().trim().optional(),
}).superRefine(({ startDate, endDate, dayDetails }, context) => {
  const date = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const selectedDates = new Set(dayDetails.map((day) => day.date));
  const dayCount = selectedDates.size;

  for (; date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    if (!selectedDates.delete(date.toISOString().slice(0, 10))) break;
  }

  if (date <= end || selectedDates.size || dayCount !== dayDetails.length) {
    context.addIssue({
      code: "custom",
      path: ["dayDetails"],
      message: "Select leave for each weekday in the date range exactly once.",
    });
  }
});

module.exports = leaveRequestSchema;
