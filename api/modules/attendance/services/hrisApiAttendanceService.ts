import { hrisApiAttendanceClient } from "@/api/modules/attendance/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  AttendanceCapabilities,
  AttendanceEntry,
  AttendanceEntryUpdateRequest,
  AttendanceEntryWriteRequest,
  AttendanceExportPreview,
  AttendanceExportRequest,
  AttendanceNotLogging,
  PersonWorkSchedules,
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

const trimmed = (text: string | null | undefined): string | null => (text?.trim() ? text.trim() : null);

/** Only the keys the backend reads travel, so the BFF passes nothing through by accident. */
const periodOf = (body: AttendancePeriod): AttendancePeriod => ({
  from: body.from,
  to: body.to,
  expectedUntil: body.expectedUntil ?? null,
});

/**
 * The seam for Attendance and the work schedule: every transport — route handler, server action,
 * RSC — converges here. Authorization is Java's; nothing is checked on this side.
 */
export class HrisApiAttendanceService {
  public async log(userId: string, period: AttendancePeriod): Promise<AttendanceLog> {
    return hrisApiAttendanceClient.log(userId, periodOf(period));
  }

  public async capabilities(userId: string): Promise<AttendanceCapabilities> {
    return hrisApiAttendanceClient.capabilities(userId);
  }

  public async logEntries(userId: string, body: AttendanceEntryWriteRequest): Promise<AttendanceEntry[]> {
    return hrisApiAttendanceClient.logEntries(userId, {
      dates: body.dates,
      startTime: body.startTime ?? null,
      endTime: body.endTime ?? null,
      description: trimmed(body.description),
      pieces: body.pieces?.length
        ? body.pieces.map((p) => ({ startTime: p.startTime, endTime: p.endTime, description: trimmed(p.description) }))
        : null,
    });
  }

  public async amendEntry(userId: string, entryId: string, body: AttendanceEntryUpdateRequest): Promise<AttendanceEntry> {
    return hrisApiAttendanceClient.amendEntry(userId, entryId, {
      startTime: body.startTime,
      endTime: body.endTime,
      description: trimmed(body.description),
      version: body.version,
    });
  }

  public async report(body: AttendanceReportRequest): Promise<AttendanceReportPage> {
    return hrisApiAttendanceClient.report({
      ...periodOf(body),
      q: body.q ?? null,
      filters: body.filters?.length ? body.filters : null,
      cursor: body.cursor ?? null,
      limit: body.limit ?? null,
      missingOnly: body.missingOnly ?? null,
      groupBy: body.groupBy ?? null,
    });
  }

  public async exportReport(body: AttendanceExportRequest, format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiAttendanceClient.exportReport({
      ...periodOf(body),
      q: body.q ?? null,
      filters: body.filters?.length ? body.filters : null,
      format,
    });
  }

  public async exportPreview(body: AttendanceExportRequest): Promise<AttendanceExportPreview> {
    return hrisApiAttendanceClient.exportPreview({
      ...periodOf(body),
      q: body.q ?? null,
      filters: body.filters?.length ? body.filters : null,
    });
  }

  public async personalSchedules(): Promise<PersonWorkSchedules[]> {
    const people = await hrisApiAttendanceClient.personalSchedules();
    return people.map((person) => ({ ...person, avatarUrl: resolveBackendAssetUrl(person.avatarUrl) }));
  }

  public async notLogging(): Promise<AttendanceNotLogging[]> {
    return hrisApiAttendanceClient.notLogging();
  }

  public async setLogsHours(userId: string, logsHours: boolean): Promise<void> {
    return hrisApiAttendanceClient.setLogsHours(userId, logsHours);
  }

  public async payPeriod(date?: string | null): Promise<AttendancePayPeriod> {
    return hrisApiAttendanceClient.payPeriod(date);
  }

  public async myWeek(): Promise<AttendanceMyWeek> {
    return hrisApiAttendanceClient.myWeek();
  }

  public async views(): Promise<AttendanceView[]> {
    return hrisApiAttendanceClient.views();
  }

  public async createView(body: { name: string; payload: AttendanceViewPayload }): Promise<AttendanceView> {
    return hrisApiAttendanceClient.createView({ name: body.name, payload: body.payload });
  }

  public async updateView(id: string, body: { name: string; payload: AttendanceViewPayload }): Promise<AttendanceView> {
    return hrisApiAttendanceClient.updateView(id, { name: body.name, payload: body.payload });
  }

  public async reorderViews(ids: string[]): Promise<AttendanceView[]> {
    return hrisApiAttendanceClient.reorderViews(ids);
  }

  public async workSchedules(userId: string): Promise<WorkSchedule[]> {
    return hrisApiAttendanceClient.workSchedules(userId);
  }

  public async addWorkSchedule(userId: string, body: WorkScheduleWriteRequest): Promise<WorkSchedule> {
    return hrisApiAttendanceClient.addWorkSchedule(userId, body);
  }

  public async changeWorkSchedule(userId: string, scheduleId: string, body: WorkScheduleWriteRequest): Promise<WorkSchedule> {
    return hrisApiAttendanceClient.changeWorkSchedule(userId, scheduleId, body);
  }

  public async cancelWorkSchedule(userId: string, scheduleId: string): Promise<void> {
    await hrisApiAttendanceClient.cancelWorkSchedule(userId, scheduleId);
  }
}

export const hrisApiAttendanceService = new HrisApiAttendanceService();
