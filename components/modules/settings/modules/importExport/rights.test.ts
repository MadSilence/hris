import type { AccessCheck, EffectiveAccess } from "@/models/access";
import { EXPORT_GRANTS, holdsAny, IMPORT_GRANTS } from "./rights";

/** What the server asks for each part of a company export; two rights are both needed. */
const EXPORT_PARTS: Record<string, string[]> = {
  PEOPLE: ["PEOPLE.PROFILE:EDIT"],
  STRUCTURE: ["ORG.DEPARTMENT:EDIT", "ORG.TEAM:EDIT"],
  JOBS: ["JOBS.FAMILY:EDIT"],
  PLACES: ["ORG.OFFICE:EDIT", "ORG.LEGAL_ENTITY:EDIT"],
  TIME_OFF_POLICIES: ["PEOPLE.TIME_OFF_POLICIES:EDIT"],
  LEAVE: ["PEOPLE.TIME_OFF:MANAGE"],
  TIMESHEETS: ["PEOPLE.ATTENDANCE:MANAGE"],
  ROLES: ["ROLES.ROLE:EDIT"],
};

/** What the server asks for each kind of import. A structure file is run with either right: its rows are asked one by one. */
const IMPORT_KINDS: Record<string, string[]> = {
  PEOPLE_CREATE: ["PEOPLE.PROFILE:MANAGE"],
  "ORG_STRUCTURE departments": ["ORG.DEPARTMENT:EDIT"],
  "ORG_STRUCTURE teams": ["ORG.TEAM:EDIT"],
  "LEAVE_BALANCES and PAST_LEAVES": ["PEOPLE.TIME_OFF:MANAGE"],
};

const reader = (rights: string[]): EffectiveAccess => ({
  permissions: Object.fromEntries(rights.map((right) => {
    const [resource, action] = right.split(":");
    return [resource, { [action]: ["COMPANY"] }];
  })) as EffectiveAccess["permissions"],
  fields: {},
  moduleSummary: {},
  accessHash: "h",
  systemOwner: false,
  admin: false,
});
const named = (grant: AccessCheck | AccessCheck[]) => [grant].flat().map((right) => `${right.resource}:${right.action}`).sort().join(" + ");

describe.each([["export", EXPORT_GRANTS, EXPORT_PARTS], ["import", IMPORT_GRANTS, IMPORT_KINDS]] as const)("who is offered the %s", (_page, grants, server) => {
  it("is asked what the server asks, part by part", () => {
    expect(grants.map(named).sort()).toEqual(Object.values(server).map((rights) => [...rights].sort().join(" + ")).sort());
  });

  it("is whoever holds all of one part's rights", () => {
    for (const rights of Object.values(server)) {
      expect(holdsAny(reader(rights), grants)).toBe(true);
      if (rights.length > 1) for (const alone of rights) expect(holdsAny(reader([alone]), grants)).toBe(false);
    }
  });
});

it("offers no timesheets where the company keeps none", () => {
  expect(holdsAny(reader(["PEOPLE.ATTENDANCE:MANAGE"]), EXPORT_GRANTS, false)).toBe(false);
});
