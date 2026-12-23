import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import { hrisPublicHolidayCalendarsService as service } from "@/api/modules/publicHolidays/calendars/services";
import type { SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";

export class PublicHolidayCalendarsRoutes {
  public list = async () => Response.json(await service.list());
  public getById = async (id: string) => Response.json(await service.getById(id));
  public choices = async () => Response.json(await service.choices());
  public removal = async (id: string) => Response.json(await service.removal(id));
  public holders = async (id: string) => Response.json(await service.holders(id));
  public ofOffice = async (officeId: string) => Response.json(await service.ofOffice(officeId));
  public way = async () => Response.json(await service.way());
  /** Writes nothing: a read that needs a body. */
  public previewWay = async (req: Request) =>
    Response.json(await service.previewWay((await req.json()) as SaveHolidayWay));
  public ofPerson = async (userId: string) => Response.json(await service.ofPerson(userId));
  public exportCalendars = async (req: Request) => streamBinary(await service.exportCalendars(formatOf(req)));
  public exportCalendar = async (req: Request, id: string) =>
    streamBinary(await service.exportCalendar(id, formatOf(req)));
}

export const publicHolidayCalendarsRoutes = new PublicHolidayCalendarsRoutes();
