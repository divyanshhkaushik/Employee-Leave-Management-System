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

  for (let date = new Date(startingDate); date <= endingDate; date.setUTCDate(date.getUTCDate() + 1)) {
    const weekday = date.getUTCDay();

    if (weekday !== 0 && weekday !== 6) {
      selectedDates.delete(date.toISOString().slice(0, 10));
      //it deletes the dates which are consistent, if there is inconsistency, then it remains 
      //and the validation fails.
    }
  }

  if (selectedDates.size !== 0 || dayCount !== dayDetails.length/* for duplicate validation failure*/) { 
    context.addIssue({
      code: "custom",
      path: ["dayDetails"],
      message: "Select leave for each weekday in the date range exactly once.",
    });
  }
});

module.exports = leaveRequestSchema;
