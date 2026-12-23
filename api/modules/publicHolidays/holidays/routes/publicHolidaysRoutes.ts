import { hrisPublicHolidaysService as service } from "@/api/modules/publicHolidays/holidays/services";

export class PublicHolidaysRoutes {
  public list = async (req: Request, calendarId: string) => {
    const year = new URL(req.url).searchParams.get("year");
    return Response.json(await service.list(calendarId, year ? Number(year) : undefined));
  };

  public deleteImpact = async (calendarId: string, holidayId: string) =>
    Response.json(await service.deleteImpact(calendarId, holidayId));
}

export const publicHolidaysRoutes = new PublicHolidaysRoutes();
