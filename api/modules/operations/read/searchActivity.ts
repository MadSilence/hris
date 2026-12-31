import { hrisActivityLogService } from "@/api/modules/activityLog/services";
import { logsHref, type ActivityCatalog, type ActivityLogEntry, type ActivityLogFilters } from "@/models/activityLog";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import type { Operation, OperationError } from "../operation";
import { entriesForModel, type SaidEntry } from "./activityHealth";

type Args = {
  personId?: string;
  byPersonId?: string;
  module?: string;
  action?: string;
  from?: string;
  to?: string;
  text?: string;
};

const ENTRIES = 20;
const CHANGES = 8;
const VALUE_MAX = 120;
const CHOICES = 40;
/** What the backend writes in place of a value removed with its person's data. */
const ERASED = "@erased";
const REMOVED = "removed";

const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const valueOf = (value: string | null) =>
  value === null ? null : value === ERASED ? REMOVED : value.length > VALUE_MAX ? `${value.slice(0, VALUE_MAX)}…` : value;

/** The catalogue's own codes for what the model named, by code or by the words the Logs page shows. */
const codesOf = (catalog: ActivityCatalog, { module, action }: Args): { module?: string; action?: string } | OperationError => {
  const inModule = module ? catalog.modules.find((m) => same(m.code, module) || same(m.label, module)) : undefined;
  if (module && !inModule) return refused(`There is no module "${module}". The modules: ${catalog.modules.map((m) => m.code).join(", ")}.`);
  if (!action) return { module: inModule?.code };
  const actions = catalog.actions.filter((a) => !inModule || a.module === inModule.code);
  const found = actions.find((a) => same(a.code, action) || same(a.label, action));
  if (found) return { module: inModule?.code, action: found.code };
  const words = action.toLowerCase().split(/[\s_]+/).filter(Boolean);
  const near = actions.filter((a) => words.some((w) => `${a.code} ${a.label}`.toLowerCase().includes(w)));
  const offered = (near.length > 0 ? near : inModule ? actions : []).slice(0, CHOICES).map((a) => a.code);
  return refused(`There is no action "${action}".${offered.length > 0 ? ` Some there are: ${offered.join(", ")}.` : " Give a module to be told its actions."}`);
};

const PEOPLE = 20;

/** Everybody a line about several people names. */
const namesOf = (entry: ActivityLogEntry) => {
  const people = entry.targetPeople ?? [];
  if (people.length === 0) return null;
  const more = people.length - PEOPLE;
  return people.slice(0, PEOPLE).map((person) => person.name ?? "somebody who left").join(", ") + (more > 0 ? ` and ${more} more` : "");
};

/** The text matches what is said, not what was withheld: an entry found by a withheld name would tell it. */
const stillMatches = (text: string, entry: ActivityLogEntry, said: SaidEntry) => {
  const needle = text.trim().toLowerCase();
  const seen = [entry.actorName, said.objectName, entry.targetUserName].filter((v) => v !== WITHHELD);
  if (seen.some((v) => v?.toLowerCase().includes(needle))) return true;
  const label = said.what.toLowerCase();
  return said.what !== WITHHELD && needle.split(/\s+/).every((word) => label.includes(word));
};

/** The company's journal: who did what to whom, and what the values were before and after. */
export const searchActivity: Operation<Args> = {
  name: "search_activity",
  description:
    "Searches the company's Logs: who changed what and when, newest first, with the values before and after. Use it for \"who changed Anna's manager?\" or \"what happened to this policy last week?\". Needs the right to read the Logs. module and action are the Logs page's own; a wrong one is answered with those there are. text matches names and actions, never values.",
  kind: "read",
  doors: ["panel"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid", description: "Whom it happened to." },
      byPersonId: { type: "string", format: "uuid", description: "Who did it." },
      module: { type: "string", maxLength: 60, description: "For example TIME_OFF." },
      action: { type: "string", maxLength: 100 },
      from: { type: "string", format: "date" },
      to: { type: "string", format: "date" },
      text: { type: "string", maxLength: 100 },
    },
    additionalProperties: false,
  },
  handler: async (args) => {
    const { personId, byPersonId, from, to } = args;
    if (from && to && from > to) return refused("The first day comes after the last one.");
    const codes = args.module || args.action ? codesOf(await hrisActivityLogService.catalog(), args) : {};
    if ("error" in codes) return codes;
    const text = args.text?.trim() || undefined;
    const filters: ActivityLogFilters = {
      ...(from ? { from: `${from}T00:00:00` } : {}),
      ...(to ? { to: `${to}T23:59:59` } : {}),
      ...codes,
      ...(personId ? { targetUserId: personId } : {}),
      ...(byPersonId ? { actorUserId: byPersonId } : {}),
      ...(text ? { search: text } : {}),
    };
    const page = await hrisActivityLogService.search(filters, null, ENTRIES);
    const say = await entriesForModel();
    const items = page.items.flatMap((entry) => {
      const said = say(entry);
      if (text && !healthDataAllowed() && !stillMatches(text, entry, said)) return [];
      return [{
        // Written in UTC with no zone on it.
        at: /(?:Z|[+-]\d{2}:\d{2})$/.test(entry.createdAt) ? entry.createdAt : `${entry.createdAt}Z`,
        what: said.what,
        module: entry.module,
        by: entry.actorName ?? entry.actorType,
        ...(entry.source ? { through: entry.source } : entry.via ? { through: entry.via } : {}),
        ...(entry.impersonatedByName ? { actingAsThem: entry.impersonatedByName } : {}),
        about: entry.targetUserName ?? namesOf(entry),
        ...(said.objectName && said.objectName !== entry.targetUserName ? { object: said.objectName } : {}),
        ...(said.mentions.length > 0 ? { names: Object.fromEntries(said.mentions.slice(0, CHANGES).map((m) => [m.key.replace(/Id/, ""), m.name])) } : {}),
        ...(said.changes.length > 0
          ? { changes: said.changes.slice(0, CHANGES).map((c) => ({ field: c.field, before: valueOf(c.before), after: valueOf(c.after) })) }
          : {}),
        ...(said.changes.length > CHANGES ? { moreChanges: said.changes.length - CHANGES } : {}),
      }];
    });
    return { items, more: page.nextCursor !== null, link: logsHref(filters) };
  },
};
