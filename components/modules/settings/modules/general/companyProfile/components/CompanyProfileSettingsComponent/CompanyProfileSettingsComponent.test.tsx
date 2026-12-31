import { ActionError } from "@/lib/errors/ActionError";
import { act, fireEvent, render, screen } from "@testing-library/react";

import type { CalendarFieldProps } from "@/components/modules/publicHolidays/CalendarField";
import type { HolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { Company } from "@/models/company/Company";
import type { CompanySettings } from "@/models/company/CompanySettings";
import { partialMock } from "@/test/types";
import { CompanyProfileSettingsComponent } from "./CompanyProfileSettingsComponent";

// The field's own list is its test.
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/settings" }));
jest.mock("@/components/modules/publicHolidays/CalendarField", () => ({
  CalendarField: ({ id, value, onChange }: CalendarFieldProps) => (
    <button type="button" id={id} role="combobox" aria-expanded={false} aria-controls="list" onClick={() => onChange({ kind: "COUNTRY", countryCode: "PL", regionCode: null })}>
      {JSON.stringify(value)}
    </button>
  ),
}));
jest.mock("@/components/modules/publicHolidays/CalendarMark", () => ({ CalendarMark: () => null }));

const company: Company = {
  id: "company-1",
  name: "Acme",
  subdomain: "acme",
  companyLogo: null,
  description: "We build things.",
  website: "https://six.example",
  version: 4,
};

const settings: CompanySettings = {
  timezone: "Europe/Warsaw",
  workingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
  weekStartDay: "MONDAY",
  language: "en",
  version: 9,
};

const calendar = (id: string, name: string, companyDefault = false) =>
  partialMock<HolidayCalendar>({ id, name, companyDefault, countryCode: "LT" });

type Props = React.ComponentProps<typeof CompanyProfileSettingsComponent>;

const renderPage = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    company,
    settings,
    calendars: [calendar("lt", "Lithuania", true), calendar("pl", "Poland")],
    canEdit: true,
    canEditCalendar: true,
    onSave: jest.fn(async () => ({ company: { ...company, version: 5 }, settings: { ...settings, version: 10 } })),
    saving: false,
    error: null,
    ...overrides,
  };
  return { props, ...render(<CompanyProfileSettingsComponent {...props} />) };
};

const save = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
const nameInput = () => screen.getByLabelText("Company name");
const pickPoland = () => fireEvent.click(screen.getByLabelText("Holiday calendar"));

describe("Settings › Company", () => {
  it("always offers Save, and says whether anything waits for it", async () => {
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("All changes are saved.");

    fireEvent.change(nameInput(), { target: { value: "Seven Software" } });
    expect(screen.getByRole("status")).toHaveTextContent("You have unsaved changes");
  });

  it("sends only what changed, with the versions the form was opened with", async () => {
    const { props } = renderPage();
    fireEvent.change(nameInput(), { target: { value: "  Seven Software  " } });
    await save();

    expect(props.onSave).toHaveBeenCalledTimes(1);
    expect(props.onSave).toHaveBeenCalledWith({
      company: { name: "Seven Software", website: "https://six.example", version: 4 },
    });
  });

  it("sends the working week in its own order and the calendar in the same save", async () => {
    const { props } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Sun" }));
    fireEvent.click(screen.getByRole("button", { name: "Mon" }));
    pickPoland();
    await save();

    expect(props.onSave).toHaveBeenCalledWith({
      settings: expect.objectContaining({
        workingDays: ["TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SUNDAY"],
        version: 9,
      }),
      holidayCalendar: { kind: "COUNTRY", countryCode: "PL" },
    });
  });

  it("says everything is saved, though the calendar's read still answers with the old one", async () => {
    renderPage();
    pickPoland();
    await save();
    expect(screen.getByRole("status")).toHaveTextContent("All changes are saved.");
  });

  it("follows a calendar the save has added once the read answers, with nothing left to save", async () => {
    const { props, rerender } = renderPage();
    pickPoland();
    await save();
    rerender(<CompanyProfileSettingsComponent {...props} calendars={[calendar("lt", "Lithuania"), calendar("pl", "Poland", true)]} />);
    expect(screen.getByLabelText("Holiday calendar")).toHaveTextContent('{"kind":"CALENDAR","calendarId":"pl"}');
    expect(screen.getByRole("status")).toHaveTextContent("All changes are saved.");
  });

  it("holds the version once edited, so a colleague's save in between is refused", async () => {
    const { props, rerender } = renderPage();
    fireEvent.change(nameInput(), { target: { value: "Seven Software" } });
    rerender(<CompanyProfileSettingsComponent {...props} company={{ ...company, website: "changed.example", version: 5 }} />);
    await save();
    expect(props.onSave).toHaveBeenCalledWith({ company: expect.objectContaining({ version: 4 }) });
  });

  it("puts what was typed over the colleague's save it was refused for", async () => {
    const onSave = jest.fn().mockRejectedValueOnce(new ActionError({ code: "E00409" })).mockResolvedValue({});
    const { props, rerender } = renderPage({ onSave });
    fireEvent.change(nameInput(), { target: { value: "Seven Software" } });
    await save();
    rerender(<CompanyProfileSettingsComponent {...props} company={{ ...company, website: "changed.example", version: 5 }} />);
    expect(screen.getByText("Somebody else saved this page. Your changes are kept below.")).toBeInTheDocument();
    expect(nameInput()).toHaveValue("Seven Software");
    await save();
    expect(onSave).toHaveBeenLastCalledWith({ company: expect.objectContaining({ name: "Seven Software", website: "changed.example", version: 5 }) });
  });

  it("names what is missing after Save, and sends nothing", async () => {
    const { props } = renderPage();
    fireEvent.change(nameInput(), { target: { value: " " } });
    for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri"]) fireEvent.click(screen.getByRole("button", { name: day }));
    expect(screen.queryByText("A company name is required.")).not.toBeInTheDocument();

    await save();
    expect(screen.getByText("A company name is required.")).toBeInTheDocument();
    expect(screen.getByText("Select at least one working day.")).toBeInTheDocument();
    expect(props.onSave).not.toHaveBeenCalled();
  });

  it("keeps what was typed when the save is refused, and shows the refusal", async () => {
    const { props, rerender } = renderPage({ onSave: jest.fn().mockRejectedValue(new Error("no")) });
    fireEvent.change(nameInput(), { target: { value: "Seven Software" } });
    await save();
    rerender(<CompanyProfileSettingsComponent {...props} error="Somebody else changed this." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Somebody else changed this.");
    expect(nameInput()).toHaveValue("Seven Software");
  });

  it("shows plain values and no Save to a reader", () => {
    renderPage({ canEdit: false, company: { ...company, website: null } });
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText("Not added")).toBeInTheDocument();
    expect(screen.getByText("Mon, Tue, Wed, Thu, Fri")).toBeInTheDocument();
  });

  it("leaves the calendar to whoever may change calendars, and out for who may not see them", () => {
    const { unmount } = renderPage({ canEditCalendar: false });
    expect(screen.queryByRole("combobox", { name: "Holiday calendar" })).not.toBeInTheDocument();
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    unmount();

    renderPage({ calendars: null });
    expect(screen.queryByText("Public holidays")).not.toBeInTheDocument();
  });
});
