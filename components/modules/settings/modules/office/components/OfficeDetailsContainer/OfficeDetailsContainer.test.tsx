import { act, fireEvent, render, screen } from "@testing-library/react";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Office } from "@/models/office";
import OfficeDetailsContainer from "./OfficeDetailsContainer";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

let office: Office;
const sending = { mutate: jest.fn(), mutateAsync: jest.fn(), isPending: false, reset: jest.fn() };
let update: typeof sending & { data?: unknown };
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ data: [office], isError: false }),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useUpdateOfficeAction", () => ({ useUpdateOfficeAction: () => update }));
jest.mock("@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction", () => ({
  useArchiveOfficeAction: () => sending,
  useRestoreOfficeAction: () => sending,
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useDeleteOfficeAction", () => ({ useDeleteOfficeAction: () => sending }));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/useHolidayCalendarBinding", () => ({
  useHolidayCalendarBinding: () => ({ data: { calendarId: "lt", calendarName: "Lithuania" }, isError: false }),
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars", () => ({
  usePublicHolidayCalendars: () => ({
    data: [
      { id: "lt", name: "Lithuania", status: PublicHolidayCalendarStatus.Active, sourceCountryCode: "LT" },
      { id: "pl", name: "Poland", status: PublicHolidayCalendarStatus.Active, sourceCountryCode: "PL" },
    ],
    isError: false,
  }),
}));
// The page around the details — its tabs, people and menu — reads through react-query and has its own test.
jest.mock("@/components/modules/settings/modules/places/PlacePage", () => ({
  PlacePage: ({ mark, children }: { mark: React.ReactNode; children: React.ReactNode }) => <>{mark}{children}</>,
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ id, value, onChange }: { id: string; value: { id: string } | null; onChange: (v: null) => void }) => (
    <button id={id} type="button" onClick={() => onChange(null)}>{value?.id ?? "nobody"}</button>
  ),
}));
let mayEdit = true;
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => action === "VIEW" || mayEdit,
}));

const save = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));

describe("Settings › an office", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mayEdit = true;
    office = {
      id: "vno", name: "Vilnius office", isSystem: false, archived: false, headquarters: false, version: 3,
      managerUserId: "mia", manager: { id: "mia", firstName: "Mia", lastName: "Fischer" },
      country: "LT", city: "Vilnius", street: "Gedimino pr.", building: "20", postCode: "01103", email: "vilnius@acme.com",
    };
    update = { ...sending, mutateAsync: jest.fn(async () => ({ status: ActionStatus.SUCCESS })), data: undefined };
  });

  it("saves the whole page at once, and leaves the calendar out while it is the same", async () => {
    render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.click(screen.getByRole("switch", { name: "Headquarters" }));
    fireEvent.click(screen.getByLabelText("Office manager"));
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "+370 5" } });
    await save();
    const sent = update.mutateAsync.mock.calls[0][0];
    expect(sent).toMatchObject({ id: "vno", headquarters: true, clearManager: true, phone: "+370 5", country: "LT", version: 3 });
    expect(sent).not.toHaveProperty("holidayCalendar");
    expect(sent).not.toHaveProperty("managerUserId");
    expect(screen.getByText("All changes are saved.")).toBeInTheDocument();
  });

  it("sends a new calendar with the rest", async () => {
    render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.focus(screen.getByLabelText("Calendar"));
    fireEvent.click(screen.getByRole("option", { name: "Poland" }));
    await save();
    expect(update.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ holidayCalendar: { calendarId: "pl" } }));
  });

  it("holds the version it was opened with when a colleague saves in between", async () => {
    const { rerender } = render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Kaunas" } });
    office = { ...office, version: 4, phone: "1" };
    rerender(<OfficeDetailsContainer officeId="vno" />);
    await save();
    expect(update.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ city: "Kaunas", version: 3 }));
  });

  it("keeps what was typed when the save is refused, and says why", async () => {
    update.mutateAsync = jest.fn(async () => ({ status: ActionStatus.ERROR }));
    update.data = { status: ActionStatus.ERROR, errorMessage: "An office with this name already exists." };
    render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Tallinn office" } });
    await save();
    expect(screen.getByLabelText("Name")).toHaveValue("Tallinn office");
    expect(screen.getByText("An office with this name already exists.")).toBeInTheDocument();
  });

  it("does not send a blank name", async () => {
    render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: " " } });
    await save();
    expect(update.mutateAsync).not.toHaveBeenCalled();
    expect(screen.getByText("Please enter an office name.")).toBeInTheDocument();
  });

  it("gives a reader values, not fields", () => {
    mayEdit = false;
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByText("Mia Fischer")).toBeInTheDocument();
    expect(screen.getByText("Gedimino pr. 20, 01103 Vilnius, Lithuania")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });
});
