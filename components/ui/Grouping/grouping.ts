import type { useTranslations } from "next-intl";
import { isReadCompanyWide } from "@/models/user/fields";
import type { FieldDTO } from "@/models/user/fields";

/**
 * Grouping people into bands (pure; calendar and People table). Offered only with a company-wide VIEW on the field,
 * since every band prints its value; the server enforces the same.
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
 * A stored or linked `grouping`, read defensively: a stored payload is unchecked JSON and an address is typed by
 * anyone, so an unknown value — or none — reads as flat.
 */
export const parseGrouping = (value: unknown): PeopleGrouping | null =>
  typeof value === "string" && (PEOPLE_GROUPINGS as readonly string[]).includes(value) ? (value as PeopleGrouping) : null;

/**
 * The groupings this reader may use: the field in their catalogue with a company-wide read. Nothing until the
 * catalogue has loaded — offering then withdrawing an option is worse than a menu that fills in a moment later.
 */
export const availableGroupings = (fields: FieldDTO[] | undefined): PeopleGrouping[] => {
  if (!fields) return [];
  return PEOPLE_GROUPINGS.filter((g) => {
    const field = fields.find((f) => f.id === GROUPING_FIELD_ID[g]);
    return Boolean(field && isReadCompanyWide(field));
  });
};

/**
 * How many applied filter chips a toolbar shows before "+N more": its room, less one for each pill that takes a chip's
 * place (a picked Group pill, the calendar's one person).
 */
export const filterChipsShown = (room: number, taken: { grouped: boolean; person?: boolean }): number =>
  Math.max(0, room - (taken.grouped ? 1 : 0) - (taken.person ? 1 : 0));
