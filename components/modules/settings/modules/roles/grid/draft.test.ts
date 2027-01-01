import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import { RESOURCE_GROUPS } from "@/models/access";
import { accessChanges } from "./changes";
import {
  addsTo, boxOf, countChanges, draftOf, effectiveIn, everyoneIn, floorIn, fullDraft, mutedIn, otherOf, permissionsOf,
  pickBox, sameDraft, setBox, setMuted, setOther, type AccessDraft,
} from "@/models/role/grid/draft";
import { GRID_ROWS, MUTE_KINDS, type RowId } from "@/models/role/grid/rows";

const row = (id: RowId) => GRID_ROWS.find((one) => one.id === id)!;
const right = (resourceCode: string, action: string, ...scopes: string[]) =>
  ({ resourceCode, action, scopes }) as RolePermissionDTO;
const none: AccessDraft = {};
const only = (level: number) => ({ level, wide: false, blocks: false });
const office = (value: string) => ({ filters: [{ field: "sys:office", op: "in" as const, values: [value] }], excludeUserIds: [] });

describe("the access grid", () => {
  it("has a place for every right a role can be given", () => {
    const placed = new Set([
      ...GRID_ROWS.flatMap((one) => [...one.levels, ...(one.own ?? [])]).flatMap((level) => level.grants.map(([code]) => code)),
      ...MUTE_KINDS.map(({ code }) => code),
    ]);
    const all = RESOURCE_GROUPS.flatMap((group) => group.resources.map((resource) => resource.code));
    expect(all.filter((code) => !placed.has(code))).toEqual([]);
    expect(GRID_ROWS).toHaveLength(37);
  });

  it("gives back what it was given while nothing is touched, unknown rights included", () => {
    const saved = [right("PEOPLE.PROFILE", "VIEW", "SELF", "MY_TEAM"), right("NEW.THING", "EDIT", "COMPANY")];
    expect(permissionsOf(draftOf(saved))).toEqual([right("PEOPLE.PROFILE", "VIEW", "MY_TEAM", "SELF"), right("NEW.THING", "EDIT", "COMPANY")]);
  });

  it("sends the lower levels with a higher one", () => {
    const draft = setBox(none, row("documents"), "reports", { level: 3, wide: true, blocks: false });
    expect(permissionsOf(draft)).toEqual(["VIEW", "EDIT", "MANAGE"].map((action) => right("PEOPLE.DOCUMENTS", action, "ALL_REPORTS")));
  });

  it("logs time for others and one's own time by different rights", () => {
    const own = setBox(none, row("attendance"), "own", only(2));
    expect(own["PEOPLE.ATTENDANCE:EDIT"].scopes).toEqual(["SELF"]);
    const team = setBox(none, row("attendance"), "team", only(2));
    expect(team["PEOPLE.ATTENDANCE_FOR_OTHERS:EDIT"].scopes).toEqual(["MY_TEAM"]);
    expect(team["PEOPLE.ATTENDANCE:EDIT"]).toBeUndefined();
  });

  it("leaves nothing behind that the server added under a level", () => {
    const saved = draftOf(["VIEW", "EDIT", "MANAGE"].map((action) => right("PEOPLE.ATTENDANCE", action, "MY_TEAM")));
    expect(permissionsOf(setBox(saved, row("attendance"), "team", only(1)))).toEqual([right("PEOPLE.ATTENDANCE", "VIEW", "MY_TEAM")]);
  });

  it("counts Whole company in every narrower box and offers nothing under it", () => {
    const draft = setBox(none, row("notes"), "company", only(2));
    expect(effectiveIn(draft, none, row("notes"), "team")).toEqual(only(2));
    expect(floorIn(draft, none, row("notes"), "team").level).toBe(2);
    expect(countChanges(none, draft)).toBe(1);
  });

  it("starts from what everyone has, one's own salary with no role at all", () => {
    const base = draftOf([right("ORG.TEAM", "VIEW", "COMPANY")]);
    expect(everyoneIn(base, row("teams"), "company").level).toBe(1);
    expect(everyoneIn(none, row("salary"), "own").level).toBe(1);
    expect(addsTo(base, base, row("teams"))).toBe(false);
    expect(permissionsOf(pickBox(draftOf([right("ORG.TEAM", "VIEW", "COMPANY"), right("ORG.TEAM", "EDIT", "COMPANY")]), none, base, row("teams"), "company", only(1)))).toEqual([]);
  });

  it("is unchanged once a box goes back to what was saved", () => {
    // MANAGE alone is what an older role may hold: the box says Manages, and saying so again rewrites nothing.
    const saved = draftOf([right("ORG.TEAM", "MANAGE", "COMPANY")]);
    const away = pickBox(saved, saved, none, row("teams"), "company", only(1));
    expect(sameDraft(saved, away)).toBe(false);
    expect(sameDraft(saved, pickBox(away, saved, none, row("teams"), "company", only(2)))).toBe(true);
  });

  it("keeps other people's conditions per level, and says a shared one once", () => {
    const draft = setOther(none, row("timeOff"), [undefined, office("o1"), undefined]);
    expect(permissionsOf(draft)).toEqual([{ ...right("PEOPLE.TIME_OFF", "EDIT", "CUSTOM"), scopeFilters: office("o1") }]);
    const saved = draftOf(["VIEW", "EDIT"].map((action) => ({ ...right("PEOPLE.TIME_OFF", action, "CUSTOM"), scopeFilters: office("o1") })));
    expect(otherOf(saved, row("timeOff"))).toEqual([undefined, office("o1"), undefined]);
  });

  it("reads an older 'same office' as the condition", () => {
    expect(otherOf(draftOf([right("PEOPLE.PROFILE", "VIEW", "MY_OFFICE")]), row("profiles"))[0]).toEqual(office("MY_OFFICE"));
  });

  it("shows the System owner everything", () => {
    const full = fullDraft();
    for (const one of GRID_ROWS.filter(({ mute }) => !mute)) expect(boxOf(full, one, "company").level).toBe(one.levels.length);
    expect(mutedIn(full)).toHaveLength(5);
  });
});

describe("the review", () => {
  it("says gains and losses, and what is left", () => {
    const before = setBox(none, row("notes"), "reports", only(2));
    const after = setBox(setBox(setMuted(none, "news", true), row("notes"), "reports", only(1)), row("salary"), "reports", only(1));
    expect(accessChanges(before, after, none)).toEqual([
      { kind: "level", gain: false, row: "notes", level: "writes", own: false, who: "reports", left: "sees" },
      { kind: "level", gain: true, row: "salary", level: "sees", own: false, who: "reports" },
      { kind: "mute", gain: true, mute: "news" },
    ]);
  });

  it("names only the people added when a level reaches further", () => {
    const before = setBox(none, row("profiles"), "reports", only(1));
    const after = setBox(none, row("profiles"), "reports", { level: 1, wide: true, blocks: true });
    expect(accessChanges(before, after, none)).toEqual([
      { kind: "level", gain: true, row: "profiles", level: "sees", own: false, who: "below" },
      { kind: "blocks", gain: true, who: "reportsBelow" },
    ]);
  });
});
