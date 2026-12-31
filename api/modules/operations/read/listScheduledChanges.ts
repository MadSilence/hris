import { hrisUserScheduledChangesService } from "@/api/modules/users/modules/scheduledChanges/services";
import { cut, type Operation } from "../operation";

type Args = { from: string; to: string };

/** Java's ceiling too: a year ahead is the furthest anybody plans a person's change. */
export const MAX_SCHEDULED_WINDOW_DAYS = 366;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;
const span = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/**
 * Who has a change coming, company-wide. Java reads each person as their profile's list does, so a person or a change
 * the reader may not act on is not in the answer — there is nothing to filter here.
 */
export const listScheduledChanges = {
  name: "list_scheduled_changes",
  description:
    "Lists the changes scheduled across the company that take effect between two dates, soonest first: who it is for, " +
    "what changes (a termination, an invitation, a start, an office, team, department, job or role starting or ending) " +
    "and the day it takes effect. Only people and changes you may act on are listed. For one person's changes use " +
    `get_scheduled_changes. The window is at most ${MAX_SCHEDULED_WINDOW_DAYS} days.`,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: {
      from: { type: "string", format: "date", description: "The first day of the window, YYYY-MM-DD — usually today." },
      to: { type: "string", format: "date", description: "The last day of the window, YYYY-MM-DD." },
    },
    required: ["from", "to"],
    additionalProperties: false,
  },
  handler: async ({ from, to }) => {
    if (!ISO.test(from) || !ISO.test(to) || span(from, to) < 0) {
      return { error: { code: "INVALID_ARGUMENTS", message: "The window needs a first day on or before its last day." } };
    }
    if (span(from, to) > MAX_SCHEDULED_WINDOW_DAYS) {
      return {
        error: {
          code: "INVALID_ARGUMENTS",
          message: `The window is at most ${MAX_SCHEDULED_WINDOW_DAYS} days; ask for a shorter one.`,
        },
      };
    }
    const rows = await hrisUserScheduledChangesService.listCompany(from, to);
    return cut(
      rows.map(({ person, change }) => ({
        personId: person.id,
        personName: person.name,
        kind: change.kind,
        what: change.labelKey,
        effectiveAt: change.effectiveAt,
        fieldId: change.fieldId,
        value: change.value?.name ?? null,
        scheduledBy: change.scheduledBy?.name ?? null,
      })),
    );
  },
} satisfies Operation<Args>;
