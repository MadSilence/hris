import type { ArchiveConsequences, UnitPlacement } from "@/models/archive";

/** What people belong to and can be moved out of, by its `/api` path. */
export type PlacementKind = "departments" | "teams" | "offices" | "legal-entities" | "job-roles" | "job-family";

/** The four that make up the company, with one archive, restore, deletion and file each. */
export type CompanyUnitKind = Extract<PlacementKind, "departments" | "teams" | "offices" | "legal-entities">;

export interface RestoreUnitInput {
  id: string;
  /** The archived units below that come back with it. */
  restoreUnitIds?: string[];
  /** Where it goes when everything above it is archived. */
  placement?: UnitPlacement;
}

interface PlaceOccupancy {
  /** Everybody inside who is not inactive, the departments below included. */
  people: number;
  /** How many of `people` have not started yet. */
  notStarted: number;
  /** The live departments directly in a department; 0 elsewhere. */
  departments: number;
}

export interface PlaceArchiveImpact extends ArchiveConsequences, PlaceOccupancy {}

export interface PlaceDeleteImpact extends PlaceOccupancy {
  name: string;
  /** The inactive people who lose it from their profile. */
  inactive: number;
  /** Assignment rules that handed it out; removed with it. */
  assignmentRuleCount: number;
}

export interface MovePeopleInput {
  kind: PlacementKind;
  id: string;
  /** null takes them out without another one. */
  targetId: string | null;
}
