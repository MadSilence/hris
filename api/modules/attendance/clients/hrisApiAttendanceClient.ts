import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  AttendanceCapabilities,
  AttendanceEntry,
  AttendanceEntryUpdateRequest,
  AttendanceEntryWriteRequest,
  AttendanceExportPreview,
  AttendanceExportRequest,
  AttendanceNotLogging,
  AttendanceLog,
  AttendanceMyWeek,
  AttendancePayPeriod,
  AttendancePeriod,
  AttendanceView,
  AttendanceViewPayload,
  AttendanceReportPage,
  AttendanceReportRequest,
  WorkSchedule,
  WorkScheduleWriteRequest,
} from "@/models/attendance";

/** Backend URLs of Attendance and the work schedule. No logic: that is the service's. */
export class HrisApiAttendanceClient {
  public async log(userId: string, period: AttendancePeriod): Promise<AttendanceLog> {
    const query = new URLSearchParams({ from: period.from, to: period.to });
    if (period.expectedUntil) query.set("expectedUntil", period.expectedUntil);
    return hrisApiClient.get<AttendanceLog>(`/users/${userId}/attendance/log?${query.toString()}`);
  }

  public async capabilities(userId: string): Promise<AttendanceCapabilities> {
    return hrisApiClient.get<AttendanceCapabilities>(`/users/${userId}/attendance/capabilities`);
  }

  public async logEntries(userId: string, body: AttendanceEntryWriteRequest): Promise<AttendanceEntry[]> {
    return hrisApiClient.post<AttendanceEntry[]>(
      `/users/${userId}/attendance/entries`, body as unknown as Record<string, unknown>);
  }

  public async amendEntry(userId: string, entryId: string, body: AttendanceEntryUpdateRequest): Promise<AttendanceEntry> {
    return hrisApiClient.put<AttendanceEntry, AttendanceEntryUpdateRequest>(
      `/users/${userId}/attendance/entries/${entryId}`, body);
  }

  public async removeEntry(userId: string, entryId: string): Promise<void> {
    await hrisApiClient.delete<void>(`/users/${userId}/attendance/entries/${entryId}`);
  }

  public async report(body: AttendanceReportRequest): Promise<AttendanceReportPage> {
    return hrisApiClient.post<AttendanceReportPage>("/attendance/report", body as unknown as Record<string, unknown>);
  }

  /** The file, unread — Java names it and the route streams it through. */
  public async exportReport(body: AttendanceExportRequest & { format: "csv" | "xlsx" }): Promise<Response> {
    return hrisApiClient.postForBinary("/attendance/export", body);
  }

  public async exportPreview(body: AttendanceExportRequest): Promise<AttendanceExportPreview> {
    return hrisApiClient.post<AttendanceExportPreview>("/attendance/export/preview", body as unknown as Record<string, unknown>);
  }

  public async notLogging(): Promise<AttendanceNotLogging[]> {
    return hrisApiClient.get<AttendanceNotLogging[]>("/attendance/not-logging");
  }

  public async setLogsHours(userId: string, logsHours: boolean): Promise<void> {
    await hrisApiClient.put<void, { logsHours: boolean }>(`/users/${userId}/attendance/logs-hours`, { logsHours });
  }

  public async payPeriod(date?: string | null): Promise<AttendancePayPeriod> {
    const query = date ? `?${new URLSearchParams({ date }).toString()}` : "";
    return hrisApiClient.get<AttendancePayPeriod>(`/attendance/period${query}`);
  }

  public async myWeek(): Promise<AttendanceMyWeek> {
    return hrisApiClient.get<AttendanceMyWeek>("/me/attendance/week");
  }

  public async views(): Promise<AttendanceView[]> {
    return hrisApiClient.get<AttendanceView[]>("/attendance-views");
  }

  public async createView(body: { name: string; payload: AttendanceViewPayload }): Promise<AttendanceView> {
    return hrisApiClient.post<AttendanceView>("/attendance-views/create", body);
  }

  public async updateView(id: string, body: { name: string; payload: AttendanceViewPayload }): Promise<AttendanceView> {
    return hrisApiClient.patch<AttendanceView, { name: string; payload: AttendanceViewPayload }>(`/attendance-views/${id}`, body);
  }

  public async reorderViews(ids: string[]): Promise<AttendanceView[]> {
    return hrisApiClient.post<AttendanceView[]>("/attendance-views/reorder", { ids });
  }

  public async workSchedules(userId: string): Promise<WorkSchedule[]> {
    return hrisApiClient.get<WorkSchedule[]>(`/users/${userId}/work-schedules`);
  }

  public async addWorkSchedule(userId: string, body: WorkScheduleWriteRequest): Promise<WorkSchedule> {
    return hrisApiClient.post<WorkSchedule>(`/users/${userId}/work-schedules`, body as unknown as Record<string, unknown>);
  }

  public async changeWorkSchedule(userId: string, scheduleId: string, body: WorkScheduleWriteRequest): Promise<WorkSchedule> {
    return hrisApiClient.put<WorkSchedule>(`/users/${userId}/work-schedules/${scheduleId}`, body);
  }

  public async cancelWorkSchedule(userId: string, scheduleId: string): Promise<void> {
    await hrisApiClient.delete<void>(`/users/${userId}/work-schedules/${scheduleId}`);
  }
}

export const hrisApiAttendanceClient = new HrisApiAttendanceClient();
