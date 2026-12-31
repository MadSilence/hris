import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { CalendarFieldProps } from "@/components/modules/publicHolidays/CalendarField";
import type { Office } from "@/models/office";
import type { HolidayWayRow, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { partialMock } from "@/test/types";
import OfficeDetailsContainer from "./OfficeDetailsContainer";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

let office: Office;
const sending = { mutate: jest.fn(), mutateAsync: jest.fn(), isPending: false, reset: jest.fn() };
let update: typeof sending;
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ data: [office], isError: false }),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useUpdateOfficeAction", () => ({ useUpdateOfficeAction: () => update }));
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({
  ...jest.requireActual("@/components/modules/settings/shared/unitLifecycle"),
  useArchiveUnit: () => sending,
  useRestoreUnit: () => sending,
  useDeleteUnit: () => sending,
}));
const row = (over: Partial<HolidayWayRow> = {}) =>
  partialMock<HolidayWayRow>({ kind: "OFFICE", ref: "vno", choice: { kind: "CALENDAR", calendarId: "lt" }, decided: true, ...over });
let way: HolidayWaySettings;
let mockWayRefused = false;
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useHolidayWay: (enabled: boolean) => ({ data: enabled && !mockWayRefused ? way : undefined, isError: mockWayRefused }),
  useOfficeHolidayCalendar: (_id: string, enabled: boolean) => ({ data: enabled ? { kind: "CALENDAR", calendarId: "lt" } : undefined, isError: false }),
  useHolidayCalendars: (enabled: boolean) => ({ data: enabled ? [{ id: "lt", name: "Lithuania" }] : undefined, isError: false }),
}));
// The field's own list is its test.
jest.mock("@/components/modules/publicHolidays/CalendarField", () => ({
  CalendarField: ({ id, value, onChange }: CalendarFieldProps) => (
    <button type="button" id={id} role="combobox" aria-expanded={false} aria-controls="list" onClick={() => onChange({ kind: "COUNTRY", countryCode: "PL", regionCode: null })}>
      {JSON.stringify(value)}
    </button>
  ),
}));
jest.mock("@/components/modules/publicHolidays/CalendarMark", () => ({ CalendarMark: () => null }));
// The page around the details — its tabs, people and menu — reads through react-query and has its own test.
jest.mock("@/components/modules/settings/modules/places/PlacePage", () => ({
  PlacePage: ({ mark, archiveNote, children }: { mark: React.ReactNode; archiveNote: string; children: React.ReactNode }) => (
    <>{mark}<p data-test="archive-note">{archiveNote}</p>{children}</>
  ),
}));
jest.mock("@/components/ui/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ id, value, onChange }: { id: string; value: { id: string } | null; onChange: (v: null) => void }) => (
    <button id={id} type="button" onClick={() => onChange(null)}>{value?.id ?? "nobody"}</button>
  ),
}));
let mayEdit = true;
let mayGive = true;
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action, resource }: { action: string; resource: string }) =>
    action === "VIEW" || (mayEdit && (mayGive || resource !== "ORG.PUBLIC_HOLIDAY_CALENDAR")),
}));

const save = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));

describe("Settings › an office", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mayEdit = true;
    mayGive = true;
    mockWayRefused = false;
    way = partialMock<HolidayWaySettings>({ way: "BY_OFFICE", offices: [row()], mix: [] });
    office = {
      id: "vno", name: "Vilnius office", archived: false, headquarters: false, version: 3,
      managerUserId: "mia", manager: { id: "mia", firstName: "Mia", lastName: "Fischer" },
      country: "LT", city: "Vilnius", street: "Gedimino pr.", building: "20", postCode: "01103", email: "vilnius@acme.com",
    };
    update = { ...sending, mutateAsync: jest.fn(async () => ({ status: ActionStatus.SUCCESS })) };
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
    fireEvent.click(screen.getByLabelText("Calendar"));
    await save();
    expect(update.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ holidayCalendar: { kind: "COUNTRY", countryCode: "PL" } }));
  });

  it("shows the mix's line while the company is on the mix, and the company's calendar while a row is only proposed", () => {
    const field = () => screen.getByLabelText("Calendar");
    way = { ...way, way: "MIX", mix: [row({ choice: { kind: "NO_HOLIDAYS" } })] };
    const { unmount } = render(<OfficeDetailsContainer officeId="vno" />);
    expect(field()).toHaveTextContent('{"kind":"NO_HOLIDAYS"}');
    unmount();

    way = { ...way, way: "EVERYONE", mix: [], offices: [row({ decided: false })] };
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(field()).toHaveTextContent('{"kind":"COMPANY_CALENDAR"}');
  });

  it("says the calendar is not used while people get holidays another way", () => {
    way = { ...way, way: "BY_COUNTRY" };
    const { unmount } = render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByText(/doesn’t give holidays by office now/)).toBeInTheDocument();
    unmount();

    way = { ...way, way: "BY_OFFICE" };
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByText(/Everyone in this office gets it/)).toBeInTheDocument();
  });

  it("warns about the office's holidays only when it has a calendar of its own", () => {
    const { unmount } = render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByTestId("archive-note")).toHaveTextContent(/holiday/i);
    unmount();

    way = { ...way, offices: [row({ choice: { kind: "COMPANY_CALENDAR" } })] };
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByTestId("archive-note")).toBeEmptyDOMElement();
  });

  it("holds the version it was opened with when a colleague saves in between", async () => {
    const { rerender } = render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Kaunas" } });
    office = { ...office, version: 4, phone: "1" };
    rerender(<OfficeDetailsContainer officeId="vno" />);
    await save();
    expect(update.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ city: "Kaunas", version: 3 }));
  });

  it("does not send the calendar it was opened with over the one a colleague gave in between", async () => {
    const { rerender } = render(<OfficeDetailsContainer officeId="vno" />);
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Kaunas" } });
    way = { ...way, offices: [row({ choice: { kind: "NO_HOLIDAYS" } })] };
    rerender(<OfficeDetailsContainer officeId="vno" />);
    await save();
    expect(update.mutateAsync.mock.calls[0][0]).not.toHaveProperty("holidayCalendar");
  });

  it("keeps what was typed when the save is refused, and says why", async () => {
    update.mutateAsync = jest.fn(async () => ({ status: ActionStatus.ERROR, errorMessage: "An office with this name already exists." }));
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

  it("shows the calendar as text to whoever edits offices and may only look at calendars", async () => {
    mayGive = false;
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    expect(screen.queryByLabelText("Calendar")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Kaunas" } });
    await save();
    expect(update.mutateAsync.mock.calls[0][0]).not.toHaveProperty("holidayCalendar");
  });

  it("does not fail over a read the person no longer makes, only over one they do", () => {
    mockWayRefused = true;
    mayGive = false;
    const { unmount } = render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    unmount();

    mayGive = true;
    render(<OfficeDetailsContainer officeId="vno" />);
    expect(screen.queryByText("Lithuania")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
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
