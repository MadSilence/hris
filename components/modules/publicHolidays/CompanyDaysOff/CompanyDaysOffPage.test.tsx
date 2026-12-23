import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import type { CompanyDayOff, CompanyDayOffInput, CompanyDaysOffYear } from "@/models/publicHolidays/holidayCalendars";
import { CompanyDaysOffPage } from "./CompanyDaysOffPage";

const party: CompanyDayOff = {
  id: "p", name: "Company birthday", from: "2027-05-14", to: "2027-05-14",
  dayPart: PublicHolidayDayPart.FullDay, repeatsYearly: true, version: 3,
};
const winter: CompanyDayOff = { ...party, id: "w", name: "Winter break", from: "2027-12-29", to: "2028-01-02", repeatsYearly: false };
const yearOf = (year: number): CompanyDaysOffYear => ({
  year, currentYear: 2027, people: 63, next: party,
  days: [party, winter].map((day) => ({
    ...day, from: day.from.replace("2027", String(year)), to: day.to.replace("2028", String(year + 1)).replace("2027", String(year)),
  })),
});

const calls: Record<string, jest.Mock> = {
  createCompanyDayOffAction: jest.fn(), updateCompanyDayOffAction: jest.fn(), deleteCompanyDayOffAction: jest.fn(),
};
const impactOf = jest.fn();
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCompanyDaysOff: (year = 2027) => ({ data: yearOf(year), isError: false }),
  useCompanyDayImpact: (body: CompanyDayOffInput | null) => {
    impactOf(body);
    return { data: body ? { people: 63, peopleWithLeave: 1, days: 1 } : undefined };
  },
  useCompanyDayDeleteImpact: () => ({ data: { people: 63, peopleWithLeave: 2, days: 0.5 }, isError: false }),
  useHolidayMutation: (name: string) => ({ isPending: false, error: null, mutateAsync: calls[name] }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const click = async (element: HTMLElement) => act(async () => { fireEvent.click(element); });
// By label: asking by role reads the names of a whole year of buttons.
const pressDay = (label: string | RegExp) => click(screen.getByLabelText(label));
const pressIn = (role: "dialog" | "alertdialog", name: string) =>
  click(within(screen.getByRole(role)).getByRole("button", { name }));

beforeEach(() => {
  jest.clearAllMocks();
  Object.values(calls).forEach((call) => call.mockResolvedValue(undefined));
});

describe("CompanyDaysOffPage", () => {
  it("counts only the year's own dates of a break that runs into the next one", () => {
    render(<CompanyDaysOffPage />);
    expect(screen.getByText("days off in 2027").previousSibling).toHaveTextContent("4");
  });

  it("adds a day from the pressed date, once it has a name", async () => {
    render(<CompanyDaysOffPage />);
    await pressDay("3 March 2027");
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getAllByRole("listitem").map((line) => line.textContent)).toEqual([
      "63 people get it on top of their own calendar",
      "1 person has time off then. These days go back to their balance",
    ]);
    await pressIn("dialog", "Add day off");
    expect(within(dialog).getByText("Enter a name")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Offsite" } });
    fireEvent.click(within(dialog).getByRole("switch"));
    await pressIn("dialog", "Add day off");
    expect(calls.createCompanyDayOffAction).toHaveBeenCalledWith([
      { name: "Offsite", from: "2027-03-03", to: "2027-03-03", dayPart: "FULL_DAY", repeatsYearly: true },
    ]);
  });

  it("changes a repeating day from the year on the screen", async () => {
    render(<CompanyDaysOffPage />);
    await pressDay("Next year");
    await pressDay(/^Company birthday,/);
    expect(impactOf).toHaveBeenLastCalledWith(null);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Birthday" } });
    await pressIn("dialog", "Save");
    expect(calls.updateCompanyDayOffAction).toHaveBeenCalledWith(["p", expect.objectContaining({
      name: "Birthday", from: "2028-05-14", year: 2028, version: 3,
    })]);
  });

  it("deletes from the edit window, saying that it stops repeating", async () => {
    render(<CompanyDaysOffPage />);
    await pressDay(/^Company birthday,/);
    await pressIn("dialog", "Delete");
    expect(screen.getByText("It stops repeating")).toBeInTheDocument();
    await pressIn("alertdialog", "Delete");
    expect(calls.deleteCompanyDayOffAction).toHaveBeenCalledWith(["p", 2027, 3]);
  });

  it("only shows a year that has ended", async () => {
    render(<CompanyDaysOffPage />);
    await pressDay("Previous year");
    expect(screen.getByText("2026 has ended, so its days off can’t be changed.")).toBeInTheDocument();
    expect(screen.queryByText("Add day off")).toBeNull();
    fireEvent.click(screen.getByText("List"));
    expect(screen.getByText("Company birthday")).toBeInTheDocument();
    expect(screen.queryByLabelText("Edit Company birthday")).toBeNull();
  });
});
