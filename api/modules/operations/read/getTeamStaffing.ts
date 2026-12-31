import { UnauthorizedError } from "@/components/clients/exceptions";
import { hrisCompanyCalendarService } from "@/api/modules/calendar/services";
import { hrisTeamsService } from "@/api/modules/teams/services";
import type { CompanyCalendarAbsence } from "@/models/calendar";
import type { FilterDTO } from "@/models/user/fields";
import { displayName } from "@/models/user/personName";
import { WITHHELD } from "../healthScope";
import { cut, NOT_VISIBLE, type Operation } from "../operation";
import { calendarHref, roster } from "./listWhosOut";
import { leaveNameWithheld } from "./names";

type Args = { teamId: string; from: string; to: string };

/** A month: staffing is read day by day, and a longer window is a report. */
export const MAX_STAFFING_DAYS = 31;
const IDS_PER_CALL = 200;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
const plus = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);

/** The team's name, or that the reader may not read the team itself — the roster may still be theirs to see. */
const teamName = async (teamId: string): Promise<string> => {
  try {
    return (await hrisTeamsService.getById(teamId)).name;
  } catch (error) {
    if (error instanceof UnauthorizedError) throw error;
    return NOT_VISIBLE;
  }
};

/**
 * Who of a team is away against how many it has, composed from the company calendar's two reads — the same roster
 * and leave `list_whos_out` reads, so the reader sees here exactly whom they see on the calendar.
 */
export const getTeamStaffing = {
  name: "get_team_staffing",
  description:
    "Says how staffed a team is between two dates: how many of its members you may see, and for each day how many are " +
    "away (approved leave) and how many more have leave still pending, with how many are left. Also lists the absences " +
    `with the person's name, the policy and the dates. teamId from list_org_units. The window is at most ${MAX_STAFFING_DAYS} days.`,
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: {
      teamId: { type: "string", format: "uuid" },
      from: { type: "string", format: "date", description: "The first day of the window, YYYY-MM-DD." },
      to: { type: "string", format: "date", description: "The last day of the window, YYYY-MM-DD." },
    },
    required: ["teamId", "from", "to"],
    additionalProperties: false,
  },
  handler: async ({ teamId, from, to }) => {
    if (!ISO.test(from) || !ISO.test(to) || days(from, to) < 1) {
      return { error: { code: "INVALID_ARGUMENTS", message: "The window needs a first day on or before its last day." } };
    }
    if (days(from, to) > MAX_STAFFING_DAYS) {
      return {
        error: { code: "INVALID_ARGUMENTS", message: `The window is at most ${MAX_STAFFING_DAYS} days; ask for a shorter one.` },
      };
    }
    const filters: FilterDTO[] = [{ field: "sys:team", op: "has_any", values: [teamId] }];
    const [name, { users, cut: rosterCut }, isWithheld] = await Promise.all([teamName(teamId), roster(filters), leaveNameWithheld()]);
    const byId = new Map(users.map((u) => [u.id, u]));
    const absences: CompanyCalendarAbsence[] = [];
    for (let i = 0; i < users.length; i += IDS_PER_CALL) {
      const userIds = users.slice(i, i + IDS_PER_CALL).map((u) => u.id);
      absences.push(...(await hrisCompanyCalendarService.absences({ from, to, userIds })));
    }
    absences.sort((a, b) => a.startDate.localeCompare(b.startDate));

    const daily = Array.from({ length: days(from, to) }, (_, i) => {
      const date = plus(from, i);
      const covering = absences.filter((a) => a.startDate <= date && date <= a.endDate);
      const away = new Set(covering.filter((a) => a.status === "APPROVED").map((a) => a.userId));
      const pending = new Set(covering.filter((a) => !away.has(a.userId)).map((a) => a.userId));
      return { date, away: away.size, pending: pending.size, available: users.length - away.size };
    });

    const items = absences.map((a) => {
      const withheld = a.policyName != null && isWithheld(a.policyName);
      const user = byId.get(a.userId);
      return {
        personId: a.userId,
        personName: user ? displayName(user) : "",
        policyName: withheld ? WITHHELD : (a.policyName ?? null),
        status: a.status,
        startDate: a.startDate,
        endDate: a.endDate,
      };
    });
    return {
      teamId,
      teamName: name,
      members: users.length,
      rosterCut,
      days: daily,
      absences: cut(items),
      calendarHref: calendarHref(from, filters),
    };
  },
} satisfies Operation<Args>;
