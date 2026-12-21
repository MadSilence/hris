import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { PublicHolidayCalendarNewPage } from "./PublicHolidayCalendarNewPage";
import { ActionStatus } from "@/components/models/ActionStatus";
import { PublicHolidayTemplateProvider } from "@/api/modules/publicHolidays/templates/dto";
import { PublicHolidayType } from "@/api/modules/publicHolidays/holidays/dto";
import { createPublicHolidayCalendarAction } from "@/components/modules/settings/modules/time/publicHolidays/actions/createPublicHolidayCalendarAction";
import { replacePublicHolidayYearAction } from "@/components/modules/settings/modules/time/publicHolidays/actions/replacePublicHolidayYearAction";
import { partialMock } from "@/test/types";
import type { PublicHolidayTemplate, PublicHolidayTemplatePreview } from "@/models/publicHolidays/template";

// The first render loads the date field and the select kit cold, which can pass the default five seconds.
jest.setTimeout(20000);

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams("templateId=tpl-pl"),
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/actions/createPublicHolidayCalendarAction");
jest.mock("@/components/modules/settings/modules/time/publicHolidays/actions/replacePublicHolidayYearAction");
// A brand-new calendar's version is read before its year is written.
jest.mock("@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayCalendarsService", () => ({
  publicHolidayCalendarsService: { getById: async (id: string) => ({ id, version: 1 }) },
}));

const year = new Date().getFullYear();
const mockTemplate = partialMock<PublicHolidayTemplate>({
  id: "tpl-pl",
  provider: PublicHolidayTemplateProvider.NagerDate,
  name: "Poland holidays",
  countryCode: "PL",
  countryName: "Poland",
  regionCode: null,
});
const mockPreview: PublicHolidayTemplatePreview = {
  templateId: "tpl-pl",
  templateName: "Poland holidays",
  year,
  regionCode: null,
  holidays: [
    {
      sourceEventId: "src-1",
      name: "New Year",
      holidayDate: `${year}-01-01`,
      endDate: `${year}-01-01`,
      type: PublicHolidayType.Public,
    },
  ],
};
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayTemplate", () => ({
  usePublicHolidayTemplate: () => ({ data: mockTemplate }),
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayTemplatePreview", () => ({
  usePublicHolidayTemplatePreview: () => ({ data: mockPreview, isFetching: false, error: null, refetch: jest.fn() }),
}));

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
      <PublicHolidayCalendarNewPage />
    </QueryClientProvider>,
  );

describe("PublicHolidayCalendarNewPage — a calendar created but its year refused", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(createPublicHolidayCalendarAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "cal-9" } });
    jest.mocked(replacePublicHolidayYearAction)
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, errorMessage: "The year was not saved." })
      .mockResolvedValueOnce({ status: ActionStatus.SUCCESS, data: [] });
  });

  it("names the calendar after the place, and on retry saves only the year of the calendar it already made", async () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("The year was not saved.")).toBeInTheDocument();
    expect(createPublicHolidayCalendarAction).toHaveBeenCalledWith(expect.objectContaining({ name: "Poland" }));
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/settings/time/public-holidays/cal-9"));
    expect(createPublicHolidayCalendarAction).toHaveBeenCalledTimes(1);
    expect(replacePublicHolidayYearAction).toHaveBeenCalledTimes(2);
    expect(jest.mocked(replacePublicHolidayYearAction).mock.calls[1][0]).toEqual(
      expect.objectContaining({ calendarId: "cal-9", year }),
    );
  });
});
