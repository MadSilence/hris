import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import type { FilterDTO, UsersSearchRequest } from "@/models/user/fields";
import { LIST_LIMIT, type Operation } from "../operation";
import { personField, type Sight } from "./personFields";
import { displayName } from "@/models/user/personName";

type Args = {
  query?: string;
  fields?: string[];
  filters?: string[];
  sortField?: string;
  sortDir?: "asc" | "desc";
};

const DEFAULT_FIELDS = ["sys:job", "sys:department", "sys:team", "sys:office", "sys:manager", "sys:status"];

/**
 * People as the reader may see them: at most 25 rows with the total, only the asked-for columns, and a column the
 * reader may not see said as {@link NOT_VISIBLE}.
 */
export const searchPeople: Operation<Args> = {
  name: "search_people",
  description:
    "Searches people by name and by field filters (keys from list_people_fields). Returns at most 25 people with the total count.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "Free text: a name or an email.", maxLength: 200 },
      fields: {
        type: "array",
        items: { type: "string", maxLength: 100 },
        maxItems: 12,
        description: "Field keys (from list_people_fields) to return, e.g. sys:department.",
      },
      filters: {
        type: "array",
        maxItems: 10,
        items: {
          type: "string",
          maxLength: 500,
          description:
            "A filter as field:op:value[,value…], e.g. sys:office:in:<id>,<id>. op is one of eq, neq, contains, starts_with, in, has_any, not_in, not_has_any, before, after, between (two values), gt, gte, lt, lte.",
        },
      },
      sortField: { type: "string", maxLength: 100 },
      sortDir: { type: "string", enum: ["asc", "desc"] },
    },
    additionalProperties: false,
  },
  handler: async (args) => {
    const filters = (args.filters ?? []).map((text) => ({ text, filter: parseFilter(text) }));
    const unreadable = filters.find((f) => f.filter === null);
    if (unreadable) return { error: { code: "INVALID_ARGUMENTS", message: `The filter "${unreadable.text}" names no operator.` } };
    const selected = args.fields?.length ? args.fields : DEFAULT_FIELDS;
    const request: UsersSearchRequest = {
      limit: LIST_LIMIT,
      q: args.query ?? null,
      selectedFields: selected,
      filters: filters.length ? filters.map((f) => f.filter as FilterDTO) : null,
      sortField: args.sortField ?? null,
      sortDir: args.sortDir ?? null,
    };
    const [page, count, catalogue] = await Promise.all([
      hrisApiUsersService.search(request),
      hrisApiUsersService.searchCount(request),
      hrisApiUsersService.getFields(),
    ]);
    // A column seen across the company is seen on every row, so a missing value there is empty; one seen only in some
    // scopes cannot be told apart from a withheld one in a list, and is said as not visible rather than as empty.
    const sight = new Map<string, Sight>(
      catalogue.map((f) => [f.id, f.level === "NONE" ? "masked" : f.viewScopes?.includes("COMPANY") ? "yes" : "unknown"]),
    );
    const people = page.items.slice(0, LIST_LIMIT).map((item) => {
      const row = item as unknown as Record<string, unknown> & { custom?: Record<string, unknown> };
      const values: Record<string, unknown> = {};
      for (const key of selected) values[key] = personField(row, key, sight.get(key) ?? "masked");
      return { id: item.id, name: displayName(item), ...values };
    });
    return { people, total: count.count, truncated: count.count > people.length };
  },
};

const SINGLE = ["eq", "neq", "contains", "starts_with", "before", "after", "gt", "gte", "lt", "lte"] as const;
const LIST = ["in", "has_any", "not_in", "not_has_any"] as const;
const OPS: readonly string[] = [...SINGLE, ...LIST, "between"];

/**
 * `field:op:value[,value…]` — one string per filter keeps the schema flat for every client. A field key has a colon of
 * its own (`sys:office`, `attr:<id>`), so the operator is the first part after it that names one. Null when the text
 * names no operator; the handler says so rather than sending Java a filter it would refuse whole.
 */
export const parseFilter = (text: string): FilterDTO | null => {
  const parts = text.split(":");
  const at = parts.findIndex((part, i) => i > 0 && OPS.includes(part.toLowerCase()));
  if (at < 0) return null;
  const field = parts.slice(0, at).join(":");
  const op = parts[at].toLowerCase() as FilterDTO["op"];
  const values = parts.slice(at + 1).join(":").split(",").map((v) => v.trim()).filter(Boolean);
  if (op === "between") return { field, op, value: values[0] ?? null, valueTo: values[1] ?? null };
  if ((LIST as readonly string[]).includes(op)) return { field, op, values };
  return { field, op, value: values.join(",") };
};
