"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisCalendarFeedsService } from "@/api/modules/calendarFeeds/services";
import type { CalendarFeedDTO, CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export type CalendarFeedActionInput = { kind: CalendarFeedKind; calendarId?: string | null };

/** Makes the link on first ask. A holiday calendar's comes back with its URL every time, a person's own only when made. */
export async function issueCalendarFeedAction(input: CalendarFeedActionInput): Promise<ActionResult<CalendarFeedDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisCalendarFeedsService.issue(input.kind, input.calendarId) };
  } catch (error) {
    return toActionError(error, "issueCalendarFeedAction");
  }
}

/** Invalidates the current URL and hands back a new one — for when a link has leaked. */
export async function rotateCalendarFeedAction(input: CalendarFeedActionInput): Promise<ActionResult<CalendarFeedDTO>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisCalendarFeedsService.rotate(input.kind, input.calendarId) };
  } catch (error) {
    return toActionError(error, "rotateCalendarFeedAction");
  }
}
