import type { useTranslations } from "next-intl";
import type { FieldDTO } from "@/models/user/fields";

/**
 * Grouping a list of people into bands — the pure half, shared by the company calendar and the People table (the
 * People package of 2026-12-01 takes the calendar's Group 1:1, P2).
 *
 * One dimension at a time: department, team or office. Each is a registry field, and grouping by it prints its value
 * on every band, so it is offered only where the reader could filter by it — a company-wide VIEW on the field. The
 * server enforces the same rule; this only keeps the menu honest.
 */
export type PeopleGrouping = "DEPARTMENT" | "TEAM" | "OFFICE";

/** The `common` translator, for the helpers that name a band outside a component. */
export type CommonTranslator = ReturnType<typeof useTranslations<"common">>;

export const PEOPLE_GROUPINGS: readonly PeopleGrouping[] = ["DEPARTMENT", "TEAM", "OFFICE"];

/** The registry field each dimension is read from. */
export const GROUPING_FIELD_ID: Record<PeopleGrouping, string> = {
  DEPARTMENT: "sys:department",
  TEAM: "sys:team",
  OFFICE: "sys:office",
};

const LABEL = {
  DEPARTMENT: "grouping.department",
  TEAM: "grouping.team",
  OFFICE: "grouping.office",
} as const satisfies Record<PeopleGrouping, string>;

const NO_VALUE = {
  DEPARTMENT: "grouping.noDepartment",
  TEAM: "grouping.noTeam",
  OFFICE: "grouping.noOffice",
} as const satisfies Record<PeopleGrouping, string>;

export const groupingLabel = (t: CommonTranslator, grouping: PeopleGrouping): string => t(LABEL[grouping]);

/** A band's title. The "no value" group is named after the dimension: "No team", never "None". */
export const bandTitle = (t: CommonTranslator, grouping: PeopleGrouping, id: string | null, name: string | null): string =>
  id === null ? t(NO_VALUE[grouping]) : name?.trim() || t("grouping.untitled");

/**
 * A stored or linked `grouping`, read defensively. A payload is stored JSON that nothing on the server checks and an
 * address is typed by anyone, so an unknown value — or none, from a view saved before grouping existed — reads as flat.
 */
export const parseGrouping = (value: unknown): PeopleGrouping | null =>
  typeof value === "string" && (PEOPLE_GROUPINGS as readonly string[]).includes(value) ? (value as PeopleGrouping) : null;

/**
 * The groupings this reader may use: the field must be in their catalogue with a company-wide read. Until the
 * catalogue has loaded nothing is offered — offering and then withdrawing an option is worse than a menu that fills in
 * a moment later.
 */
export const availableGroupings = (fields: FieldDTO[] | undefined): PeopleGrouping[] => {
  if (!fields) return [];
  return PEOPLE_GROUPINGS.filter((g) => {
    const field = fields.find((f) => f.id === GROUPING_FIELD_ID[g]);
    return Boolean(field && (field.viewScopes ?? []).includes("COMPANY"));
  });
};

/**
 * How many applied filter chips a toolbar shows before "+N more" (W3): the room its line has for chips, less one for
 * each pill that takes a chip's place there — a picked Group pill, the calendar's one person.
 */
export const filterChipsShown = (room: number, taken: { grouped: boolean; person?: boolean }): number =>
  Math.max(0, room - (taken.grouped ? 1 : 0) - (taken.person ? 1 : 0));
