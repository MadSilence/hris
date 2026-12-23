import { act, fireEvent, render, screen } from "@testing-library/react";
import { CHOICES } from "@/test/fixtures/holidayWay";
import { CreateCalendarDialog } from "./CreateCalendarDialog";

const push = jest.fn();
const create = jest.fn();
let refusal: (Error & { code?: string }) | null = null;
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({ data: CHOICES, isError: false }),
  useHolidayMutation: () => ({ isPending: false, error: refusal, reset: jest.fn(), mutateAsync: create }),
}));

const make = async () => act(async () => { fireEvent.click(screen.getByRole("button", { name: "Make calendar" })); });
const type = (value: string) => fireEvent.change(screen.getByLabelText("Name"), { target: { value } });

beforeEach(() => {
  jest.clearAllMocks();
  refusal = null;
  create.mockResolvedValue({ id: "new" });
});

describe("CreateCalendarDialog", () => {
  it("asks for a name first", async () => {
    render(<CreateCalendarDialog open onOpenChange={jest.fn()} />);
    await make();
    expect(create).not.toHaveBeenCalled();
    expect(screen.getByText("Enter a name")).toBeInTheDocument();
  });

  it("starts empty with the picked icon and opens the calendar", async () => {
    render(<CreateCalendarDialog open onOpenChange={jest.fn()} />);
    type(" Support team ");
    fireEvent.click(screen.getByRole("radio", { name: "Gift" }));
    await make();
    expect(create).toHaveBeenCalledWith([{ name: "Support team", icon: "GIFT", startFrom: null }]);
    expect(push).toHaveBeenCalledWith("/settings/time/public-holidays/new");
  });

  it("starts from a country's region, and tells its opener instead of leaving", async () => {
    const germany = CHOICES.countries.find((country) => country.regions.length > 0)!;
    const region = germany.regions[0];
    const onCreated = jest.fn();
    render(<CreateCalendarDialog open onOpenChange={jest.fn()} onCreated={onCreated} />);
    type("Munich");
    const field = screen.getByRole("combobox", { name: "Start from" });
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("option", { name: region.name }));
    expect(field).toHaveValue(`${germany.name} · ${region.name}`);
    await make();
    expect(create.mock.calls[0][0][0].startFrom).toEqual({ kind: "COUNTRY", countryCode: germany.code, regionCode: region.code });
    expect(onCreated).toHaveBeenCalledWith("new", "Munich");
    expect(push).not.toHaveBeenCalled();
  });

  it("says under the name that it is taken", () => {
    refusal = Object.assign(new Error("Exists"), { code: "PHC00003" });
    render(<CreateCalendarDialog open onOpenChange={jest.fn()} />);
    expect(screen.getByText("You already have a calendar with this name")).toBeInTheDocument();
    expect(screen.queryByText("Exists")).toBeNull();
  });
});
