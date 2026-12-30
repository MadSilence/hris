"use client";

import { createContext, useContext } from "react";
import type { ResourceCode } from "@/models/access";
import type { ReferenceValueSource } from "@/models/user/fields";
import type { PeopleGroupingParam } from "@/api/modules/users/dto";
import { REFERENCE_RESOURCE } from "@/components/audience/fieldCatalog";

/**
 * True inside the filter of a list of people (`FilterPopover`). There Department, Team and Office values come from
 * `GET /users/group-options`, gated by whether the reader sees that column company-wide — not from the settings
 * catalogues, which somebody with All employees alone does not hold. Elsewhere the builder keeps the catalogue gate.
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
 * The catalogue gate a field list is built with: in a list of people the three grouping catalogues are not asked for
 * (their values come from `/users/group-options`).
 */
export const catalogGate =
  (inPeopleList: boolean, canView: (resource: ResourceCode) => boolean) =>
  (resource: ResourceCode): boolean =>
    (inPeopleList && GROUP_OPTION_RESOURCES.has(resource)) || canView(resource);
