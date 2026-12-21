import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { PublicHolidayYearEditor } from "./PublicHolidayYearEditor";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  PublicHolidayCalendarSourceType,
  PublicHolidayCalendarStatus,
  PublicHolidayCalendarWeekendSubstitution,
} from "@/api/modules/publicHolidays/calendars/dto";
import { updatePublicHolidayCalendarAction } from "@/components/modules/settings/modules/time/publicHolidays/actions/updatePublicHolidayCalendarAction";
import { replacePublicHolidayYearAction } from "@/components/modules/settings/modules/time/publicHolidays/actions/replacePublicHolidayYearAction";
import { PUBLIC_HOLIDAYS_QUERY_KEY } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { partialMock } from "@/test/types";

// The first render loads the date field and the select kit cold, which can pass the default five seconds.
jest.setTimeout(20000);

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/actions/updatePublicHolidayCalendarAction");
jest.mock("@/components/modules/settings/modules/time/publicHolidays/actions/replacePublicHolidayYearAction");

const calendar: PublicHolidayCalendar = {
  id: "cal-1",
  name: "Germany",
  status: PublicHolidayCalendarStatus.Active,
  sourceType: PublicHolidayCalendarSourceType.Manual,
  sourceExternalId: null,
  sourceCountryCode: "DE",
  sourceRegionCode: null,
  weekendSubstitution: PublicHolidayCalendarWeekendSubstitution.None,
  autoFillEnabled: true,
  archivedAt: null,
  archivedBy: null,
  holidayCount: 2,
  years: [2026],
  version: 3,
};

const holidays = [
  partialMock<PublicHoliday>({ id: "h1", name: "New Year", holidayDate: "2026-01-01", endDate: "2026-01-01", sourceEventId: null }),
  partialMock<PublicHoliday>({ id: "h2", name: "New Year's Eve", holidayDate: "2026-12-31", endDate: "2026-12-31", sourceEventId: null }),
];

const renderEditor = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const invalidate = jest.spyOn(client, "invalidateQueries");
  const onClose = jest.fn();
  render(
    <QueryClientProvider client={client}>
      <PublicHolidayYearEditor calendar={calendar} holidays={holidays} year={2026} onYearChange={jest.fn()} onClose={onClose} />
    </QueryClientProvider>,
  );
  return { invalidate, onClose };
};

const rename = (name: string) => fireEvent.change(screen.getByDisplayValue("Germany"), { target: { value: name } });
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("PublicHolidayYearEditor — saving", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(updatePublicHolidayCalendarAction).mockResolvedValue({
      status: ActionStatus.SUCCESS,
      data: { id: "cal-1", version: 4 },
    });
    jest.mocked(replacePublicHolidayYearAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: [] });
  });

  it("sends the year the version the fields' save produced, then closes", async () => {
    const { onClose } = renderEditor();

    rename("Deutschland");
    save();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updatePublicHolidayCalendarAction).toHaveBeenCalledWith({
      id: "cal-1",
      body: expect.objectContaining({ name: "Deutschland", version: 3 }),
    });
    expect(replacePublicHolidayYearAction).toHaveBeenCalledWith(
      expect.objectContaining({ calendarId: "cal-1", year: 2026, version: 4 }),
    );
  });

  it("saves only the year, on the version Edit was pressed with, when the fields did not change", async () => {
    const { onClose } = renderEditor();

    save();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updatePublicHolidayCalendarAction).not.toHaveBeenCalled();
    expect(replacePublicHolidayYearAction).toHaveBeenCalledWith(expect.objectContaining({ version: 3 }));
  });

  it("puts a refused year on the row the backend names, stays open, and retries on its own new version", async () => {
    jest.mocked(replacePublicHolidayYearAction).mockResolvedValueOnce({
      status: ActionStatus.ERROR,
      code: "PH00009",
      errorMessage: "The year was not saved.",
      fieldErrors: { "holidays[1]": "Overlaps a day of 2027." },
    });
    const { onClose } = renderEditor();

    rename("Deutschland");
    save();

    expect(await screen.findByText("Overlaps a day of 2027.")).toBeInTheDocument();
    expect(screen.getByText("The year was not saved.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    save();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(jest.mocked(updatePublicHolidayCalendarAction).mock.calls[1][0].body.version).toBe(4);
  });

  it("re-reads the calendar when the year closed under the open editor", async () => {
    jest.mocked(replacePublicHolidayYearAction).mockResolvedValueOnce({
      status: ActionStatus.ERROR,
      code: "PHC00019",
      errorMessage: "This year has ended.",
    });
    const { invalidate, onClose } = renderEditor();

    save();

    expect(await screen.findByText("This year has ended.")).toBeInTheDocument();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: [PUBLIC_HOLIDAYS_QUERY_KEY] });
    expect(onClose).not.toHaveBeenCalled();
  });
});
