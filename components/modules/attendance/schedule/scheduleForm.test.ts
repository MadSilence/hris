import { type WorkSchedule } from "@/models/attendance";
import { isDayHours, isWorkingDayHours, scheduleBody, startingMinutes } from "./scheduleForm";

const company = { workingDays: ["MONDAY", "FRIDAY"], dailyNormMinutes: 450 };

it("starts from the schedule in force, and from the company's week without one", () => {
  expect(startingMinutes(null, company)).toMatchObject({ mondayHours: 450, tuesdayHours: 0, fridayHours: 450 });
  const schedule = { mondayHours: 6, tuesdayHours: "7.5" } as unknown as WorkSchedule;
  expect(startingMinutes(schedule, company)).toMatchObject({ mondayHours: 360, tuesdayHours: 450 });
  expect(startingMinutes(null, null)).toMatchObject({ mondayHours: 0 });
});

it("takes 0 as a day off and never as a working day", () => {
  expect([isDayHours("0"), isWorkingDayHours("0")]).toEqual([true, false]);
  expect([isDayHours("7:30"), isWorkingDayHours("7:30")]).toEqual([true, true]);
  expect([isDayHours("25"), isWorkingDayHours("25")]).toEqual([false, false]);
  expect([isDayHours(""), isDayHours("abc")]).toEqual([false, false]);
});

it("sends every day in hours, 0 for a day off", () => {
  const body = scheduleBody("2027-02-01", (day) => (day === "mondayHours" ? "7:20" : null));
  expect(body).toMatchObject({ effectiveFrom: "2027-02-01", mondayHours: 7.33, tuesdayHours: 0, sundayHours: 0 });
});
