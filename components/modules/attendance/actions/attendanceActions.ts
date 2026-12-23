"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type {
  AttendanceEntry,
  AttendanceView,
  AttendanceViewPayload,
  AttendanceEntryUpdateRequest,
  AttendanceEntryWriteRequest,
  WorkSchedule,
  WorkScheduleWriteRequest,
} from "@/models/attendance";

export type LogAttendanceInput = { userId: string; body: AttendanceEntryWriteRequest };
export type AmendAttendanceInput = { userId: string; entryId: string; body: AttendanceEntryUpdateRequest };
export type RemoveAttendanceInput = { userId: string; entryId: string };
export type AddWorkScheduleInput = { userId: string; body: WorkScheduleWriteRequest };
export type ChangeWorkScheduleInput = AddWorkScheduleInput & { scheduleId: string };
export type CancelWorkScheduleInput = { userId: string; scheduleId: string };

/** Logs the same span on every picked day — written or refused as a whole. */
export async function logAttendanceAction(input: LogAttendanceInput): Promise<ActionResult<AttendanceEntry[]>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiAttendanceService.logEntries(input.userId, input.body) };
  } catch (error) {
    return toActionError(error, "logAttendanceAction");
  }
}

export async function amendAttendanceAction(input: AmendAttendanceInput): Promise<ActionResult<AttendanceEntry>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisApiAttendanceService.amendEntry(input.userId, input.entryId, input.body),
    };
  } catch (error) {
    return toActionError(error, "amendAttendanceAction");
  }
}

export async function removeAttendanceAction(input: RemoveAttendanceInput): Promise<ActionResult<null>> {
  try {
    await hrisApiAttendanceService.removeEntry(input.userId, input.entryId);
    return { status: ActionStatus.SUCCESS, data: null };
  } catch (error) {
    return toActionError(error, "removeAttendanceAction");
  }
}

/** Adds a schedule from a date. Once it has started it is history: a correction is a new row. */
export async function addWorkScheduleAction(input: AddWorkScheduleInput): Promise<ActionResult<WorkSchedule>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisApiAttendanceService.addWorkSchedule(input.userId, input.body),
    };
  } catch (error) {
    return toActionError(error, "addWorkScheduleAction");
  }
}

export async function changeWorkScheduleAction(input: ChangeWorkScheduleInput): Promise<ActionResult<WorkSchedule>> {
  try {
    return {
      status: ActionStatus.SUCCESS,
      data: await hrisApiAttendanceService.changeWorkSchedule(input.userId, input.scheduleId, input.body),
    };
  } catch (error) {
    return toActionError(error, "changeWorkScheduleAction");
  }
}

export async function cancelWorkScheduleAction(input: CancelWorkScheduleInput): Promise<ActionResult<null>> {
  try {
    await hrisApiAttendanceService.cancelWorkSchedule(input.userId, input.scheduleId);
    return { status: ActionStatus.SUCCESS, data: null };
  } catch (error) {
    return toActionError(error, "cancelWorkScheduleAction");
  }
}

export async function createAttendanceViewAction(
  input: { name: string; payload: AttendanceViewPayload },
): Promise<ActionResult<AttendanceView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiAttendanceService.createView(input) };
  } catch (error) {
    return toActionError(error, "createAttendanceViewAction");
  }
}

export async function updateAttendanceViewAction(
  input: { id: string; name: string; payload: AttendanceViewPayload },
): Promise<ActionResult<AttendanceView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiAttendanceService.updateView(input.id, input) };
  } catch (error) {
    return toActionError(error, "updateAttendanceViewAction");
  }
}

export async function reorderAttendanceViewsAction(ids: string[]): Promise<ActionResult<AttendanceView[]>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiAttendanceService.reorderViews(ids) };
  } catch (error) {
    return toActionError(error, "reorderAttendanceViewsAction");
  }
}

export type SetLogsHoursInput = { userId: string; logsHours: boolean };

/** Turns a person's Attendance off (their hours kept, hidden) or back on. */
export async function setLogsHoursAction(input: SetLogsHoursInput): Promise<ActionResult<null>> {
  try {
    await hrisApiAttendanceService.setLogsHours(input.userId, input.logsHours);
    return { status: ActionStatus.SUCCESS, data: null };
  } catch (error) {
    return toActionError(error, "setLogsHoursAction");
  }
}
