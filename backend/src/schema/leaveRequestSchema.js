const { z } = require("zod");

const dateSchema = z.iso.date().refine((date) => !date.startsWith("0000-"), {
  message: "Select a valid date.",
});  //For date in format of 2026-08-09 types

const leaveRequestSchema = z.object({
  leaveTypeId: z.number().int().positive().max(365),
  startDate: dateSchema,
  endDate: dateSchema,
  dayDetails: z.array(z.object({
    date: dateSchema,
    type: z.enum(["full", "morning", "afternoon"]),
  })).min(1),
  comment: z.string().trim().optional(),
}).superRefine(({ startDate, endDate, dayDetails }, context) => { //superRefine is used when multiple fields must be validated together.
  const startingDate = new Date(`${startDate}T00:00:00Z`);
  const endingDate = new Date(`${endDate}T00:00:00Z`); //converts to date objects
  const selectedDates = new Set(dayDetails.map((day) => day.date)); //create set of selected dates to remove duplicates
  const dayCount = selectedDates.size; 

  if (startDate > endDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after start date.",
      });
      return;
    }

  // Temporarily restrict cross-year requests
  if (startDate.slice(0, 4) !== endDate.slice(0, 4)) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "Submit a separate leave request for each calendar year.",
    });
    return;
  }

  let missingWeekday = false;

  for (let date = new Date(startingDate); date <= endingDate; date.setUTCDate(date.getUTCDate() + 1)) {
    const weekday = date.getUTCDay();

    if (weekday !== 0 && weekday !== 6) {
      if (!selectedDates.delete(date.toISOString().slice(0, 10))) {
        missingWeekday = true;
      }
    }
}

  if (missingWeekday || selectedDates.size !== 0 || dayCount !== dayDetails.length) {
  context.addIssue({
    code: "custom",
    path: ["dayDetails"],
    message: "Select leave for each weekday in the date range exactly once.",
  });
  }
});

module.exports = leaveRequestSchema;
