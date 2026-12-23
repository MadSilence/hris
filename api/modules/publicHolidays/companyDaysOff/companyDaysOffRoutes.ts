import { hrisCompanyDaysOffService as service } from "./hrisCompanyDaysOffService";
import type { CompanyDayOffInput } from "@/models/publicHolidays/holidayCalendars";

const yearOf = (req: Request) => {
  const year = new URL(req.url).searchParams.get("year");
  return year ? Number(year) : undefined;
};

export class CompanyDaysOffRoutes {
  public year = async (req: Request) => Response.json(await service.year(yearOf(req)));
  /** Writes nothing: a read that needs a body. */
  public impact = async (req: Request) => Response.json(await service.impact((await req.json()) as CompanyDayOffInput));
  public deleteImpact = async (req: Request, id: string) =>
    Response.json(await service.deleteImpact(id, yearOf(req) ?? new Date().getFullYear()));
}

export const companyDaysOffRoutes = new CompanyDaysOffRoutes();
