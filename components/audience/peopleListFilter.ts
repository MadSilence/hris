"use client";

import { createContext, useContext } from "react";
import type { ResourceCode } from "@/models/access";
import type { ReferenceValueSource } from "@/models/user/fields";
import type { PeopleGroupingParam } from "@/api/modules/users/dto";
import { REFERENCE_RESOURCE } from "@/components/audience/fieldCatalog";

/**
 * True inside the filter of a list of people (`FilterPopover`: People, the calendar board, Attendance, Salary).
 *
 * There a Department, Team or Office condition is read the way the list's Group reads it — the values from
 * `GET /users/group-options`, gated by whether the reader sees that column company-wide — not from the settings
 * catalogues (`/departments`…), which a Default User does not hold (the owner, 2026-12-03, WALK_QUESTIONS § 57).
 * Elsewhere (automations, assignment rules, access scopes) the builder is a settings tool and keeps the catalogue gate.
 */
export const PeopleListFilterContext = createContext(false);

export const usePeopleListFilter = () => useContext(PeopleListFilterContext);

/** The reference sources a list of people reads through `/users/group-options`, and the dimension each asks for. */
export const GROUP_OPTION_SOURCES: Partial<Record<ReferenceValueSource, PeopleGroupingParam>> = {
  departments: "DEPARTMENT",
  teams: "TEAM",
  offices: "OFFICE",
};

const GROUP_OPTION_RESOURCES = new Set<ResourceCode>(
  Object.keys(GROUP_OPTION_SOURCES)
    .map((source) => REFERENCE_RESOURCE[source as ReferenceValueSource])
    .filter((r): r is ResourceCode => Boolean(r)),
);

/**
 * The catalogue gate a field list is built with: in a list of people the three grouping catalogues are not asked for,
 * because their values come from `/users/group-options` (the field's own COMPANY-scope visibility still applies — it is
 * `buildAudienceFields`' first filter).
 */
export const catalogGate =
  (inPeopleList: boolean, canView: (resource: ResourceCode) => boolean) =>
  (resource: ResourceCode): boolean =>
    (inPeopleList && GROUP_OPTION_RESOURCES.has(resource)) || canView(resource);
