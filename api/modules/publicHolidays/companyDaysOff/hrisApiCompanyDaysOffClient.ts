import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CompanyDayOffInput, CompanyDaysOffYear, LeaveImpact } from "@/models/publicHolidays/holidayCalendars";

type Body = Record<string, unknown>;

export class HrisApiCompanyDaysOffClient {
  private readonly BASE_PATH = "/company-days-off";

  public year = (year?: number) =>
    hrisApiClient.get<CompanyDaysOffYear>(`${this.BASE_PATH}${year ? `?year=${year}` : ""}`);
  public impact = (body: CompanyDayOffInput) =>
    hrisApiClient.post<LeaveImpact>(`${this.BASE_PATH}/impact`, body as unknown as Body);
  public create = (body: CompanyDayOffInput) => hrisApiClient.post<void>(this.BASE_PATH, body as unknown as Body);
  public update = (id: string, body: CompanyDayOffInput) =>
    hrisApiClient.patch<void, CompanyDayOffInput>(`${this.BASE_PATH}/${id}`, body);
  public deleteImpact = (id: string, year: number) =>
    hrisApiClient.get<LeaveImpact>(`${this.BASE_PATH}/${id}/delete-impact?year=${year}`);
  public delete = (id: string, year: number, version: number) =>
    hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`, { year, version });
}

export const hrisApiCompanyDaysOffClient = new HrisApiCompanyDaysOffClient();
