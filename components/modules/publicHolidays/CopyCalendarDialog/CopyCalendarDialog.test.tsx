import { act, fireEvent, render, screen } from "@testing-library/react";
import { CALENDARS } from "@/test/fixtures/holidayWay";
import { CopyCalendarDialog } from "./CopyCalendarDialog";

const push = jest.fn();
const copy = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/providers/CompanyDataProvider/companyDataContext", () => ({
  useOptionalCompanyData: () => ({ company: { name: "Acme" } }),
}));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({}),
  useHolidayMutation: () => ({ isPending: false, error: null, reset: jest.fn(), mutateAsync: copy }),
}));

const official = CALENDARS.find((calendar) => calendar.official)!;
const submit = async () => act(async () => { fireEvent.click(screen.getByRole("button", { name: "Make a copy" })); });

beforeEach(() => {
  jest.clearAllMocks();
  copy.mockResolvedValue({ id: "copy" });
});

describe("CopyCalendarDialog", () => {
  it("names the copy after the company, moves everyone and opens it", async () => {
    render(<CopyCalendarDialog calendar={official} onClose={jest.fn()} />);
    await submit();
    expect(copy).toHaveBeenCalledWith([official.id, { name: `${official.name} · Acme`, moveEveryone: true }]);
    expect(push).toHaveBeenCalledWith("/settings/time/public-holidays/copy");
  });

  it("leaves people on the company's own calendar unless asked", async () => {
    render(<CopyCalendarDialog calendar={{ ...official, official: false }} onClose={jest.fn()} />);
    expect(screen.getByRole("switch")).not.toBeChecked();
    await submit();
    expect(copy.mock.calls[0][0][1].moveEveryone).toBe(false);
  });

  it("leaves people where they are when asked to, and stays open when refused", async () => {
    const onClose = jest.fn();
    copy.mockRejectedValue(new Error("no"));
    render(<CopyCalendarDialog calendar={official} onClose={onClose} />);
    fireEvent.click(screen.getByRole("switch"));
    await submit();
    expect(copy.mock.calls[0][0][1].moveEveryone).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});
