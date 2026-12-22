import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  HolidayCalendarBinding,
  HolidayCalendarBindingKind,
} from "@/models/publicHolidays/binding";

/** The Holiday Calendar field of an office and the company default. */
export class HrisApiHolidayCalendarBindingsClient {
  public async get(kind: HolidayCalendarBindingKind, refId: string | null): Promise<HolidayCalendarBinding> {
    const query = refId ? `?refId=${encodeURIComponent(refId)}` : "";
    return hrisApiClient.get<HolidayCalendarBinding>(`/public-holiday-bindings/${kind}${query}`);
  }
}

export const hrisApiHolidayCalendarBindingsClient = new HrisApiHolidayCalendarBindingsClient();
