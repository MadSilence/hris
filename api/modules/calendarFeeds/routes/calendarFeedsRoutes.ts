import { hrisCalendarFeedsService } from "@/api/modules/calendarFeeds/services";

// Mutations go through server actions; reads go through these methods only where a route handler exists.
export class CalendarFeedsRoutes {
  public async list(_req: Request) {
    return Response.json(await hrisCalendarFeedsService.list());
  }
}

export const calendarFeedsRoutes = new CalendarFeedsRoutes();
