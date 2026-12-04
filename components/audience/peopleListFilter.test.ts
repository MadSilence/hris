import { buildAudienceFields } from "@/components/audience/fieldCatalog";
import { catalogGate, GROUP_OPTION_SOURCES } from "@/components/audience/peopleListFilter";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";

const reference = (id: string, valueSource: string): FieldDTO =>
  partialMock<FieldDTO>({
    id,
    key: id,
    label: id,
    type: "REFERENCE",
    valueSource,
    isSystem: true,
    configurable: true,
    viewScopes: ["COMPANY"],
  } as Partial<FieldDTO>);

const fields = [
  reference("sys:department", "departments"),
  reference("sys:team", "teams"),
  reference("sys:office", "offices"),
  reference("sys:job", "jobs"),
];

// A Default User: sees the columns company-wide, reads none of the settings catalogues.
const noCatalogues = () => false;

describe("the filter of a list of people (WALK_QUESTIONS § 57, 2026-12-03)", () => {
  it("offers Department, Team and Office without their settings catalogues, and still gates the rest", () => {
    const keys = buildAudienceFields(fields, catalogGate(true, noCatalogues)).map((f) => f.key);
    expect(keys).toEqual(["sys:department", "sys:team", "sys:office"]);
  });

  it("keeps the catalogue gate outside a list of people (automations, assignment, scopes)", () => {
    expect(buildAudienceFields(fields, catalogGate(false, noCatalogues))).toHaveLength(0);
  });

  it("still requires the column itself: a field not visible company-wide is not offered", () => {
    const hidden = { ...fields[0], viewScopes: ["OWN"] } as FieldDTO;
    expect(buildAudienceFields([hidden], catalogGate(true, noCatalogues))).toHaveLength(0);
  });

  it("asks /users/group-options for the three dimensions the list groups by", () => {
    expect(GROUP_OPTION_SOURCES).toEqual({ departments: "DEPARTMENT", teams: "TEAM", offices: "OFFICE" });
  });
});
