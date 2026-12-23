import { hrisApiCompanyDaysOffClient as client } from "./hrisApiCompanyDaysOffClient";
import type { CompanyDayOffInput } from "@/models/publicHolidays/holidayCalendars";

export class HrisCompanyDaysOffService {
  public year = (year?: number) => client.year(year);
  public impact = (body: CompanyDayOffInput) => client.impact(body);
  public create = (body: CompanyDayOffInput) => client.create(body);
  public update = (id: string, body: CompanyDayOffInput) => client.update(id, body);
  public deleteImpact = (id: string, year: number) => client.deleteImpact(id, year);
  public delete = (id: string, year: number, version: number) => client.delete(id, year, version);
}

export const hrisCompanyDaysOffService = new HrisCompanyDaysOffService();
