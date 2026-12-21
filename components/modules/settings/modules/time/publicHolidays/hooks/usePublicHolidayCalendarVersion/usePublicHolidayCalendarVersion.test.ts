import { QueryClient } from "@tanstack/react-query";

import { readCalendarVersion, rememberCalendarVersion } from "./usePublicHolidayCalendarVersion";
import { publicHolidayCalendarsService } from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayCalendarsService";
import {
  getPublicHolidayCalendarQueryKey,
  getPublicHolidayCalendarsQueryKey,
} from "@/components/modules/settings/modules/time/publicHolidays/utils";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { partialMock } from "@/test/types";

jest.mock("@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayCalendarsService", () => ({
  publicHolidayCalendarsService: { getById: jest.fn() },
}));

const calendar = (id: string, version: number) => partialMock<PublicHolidayCalendar>({ id, name: id, version });

describe("the calendar version a write carries", () => {
  let client: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    client = new QueryClient();
  });

  it("takes the newer of the detail and the list without asking the server", async () => {
    client.setQueryData(getPublicHolidayCalendarQueryKey("de"), calendar("de", 4));
    client.setQueryData(getPublicHolidayCalendarsQueryKey(), [calendar("pl", 9), calendar("de", 6)]);

    expect(await readCalendarVersion(client, "de")).toBe(6);
    expect(publicHolidayCalendarsService.getById).not.toHaveBeenCalled();
  });

  it("reads the calendar again when it has never been read, or a write made the cache stale", async () => {
    jest.mocked(publicHolidayCalendarsService.getById).mockResolvedValue(calendar("de", 8));

    expect(await readCalendarVersion(client, "de")).toBe(8);

    client.setQueryData(getPublicHolidayCalendarQueryKey("de"), calendar("de", 8));
    await client.invalidateQueries({ queryKey: getPublicHolidayCalendarQueryKey("de"), refetchType: "none" });
    jest.mocked(publicHolidayCalendarsService.getById).mockResolvedValue(calendar("de", 9));

    expect(await readCalendarVersion(client, "de")).toBe(9);
    expect(publicHolidayCalendarsService.getById).toHaveBeenCalledTimes(2);
  });

  it("puts a write's answer into both caches, so the next write carries it before any refetch", async () => {
    client.setQueryData(getPublicHolidayCalendarQueryKey("de"), calendar("de", 4));
    client.setQueryData(getPublicHolidayCalendarsQueryKey(), [calendar("pl", 9), calendar("de", 4)]);

    rememberCalendarVersion(client, { id: "de", version: 5 });

    expect(client.getQueryData<PublicHolidayCalendar>(getPublicHolidayCalendarQueryKey("de"))?.version).toBe(5);
    expect(client.getQueryData<PublicHolidayCalendar[]>(getPublicHolidayCalendarsQueryKey())?.map((c) => c.version)).toEqual([9, 5]);
    expect(await readCalendarVersion(client, "de")).toBe(5);
  });

  it("ignores an answer without a version", () => {
    client.setQueryData(getPublicHolidayCalendarQueryKey("de"), calendar("de", 4));

    rememberCalendarVersion(client, undefined);

    expect(client.getQueryData<PublicHolidayCalendar>(getPublicHolidayCalendarQueryKey("de"))?.version).toBe(4);
  });
});
