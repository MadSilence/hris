import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

import { buildOrgForest, canBeManagerOf, canLoseManager, type OrgTreeNode } from "./buildOrgTree";

const person = (id: string, managerId: string | null, extra: Partial<OrgChartUser> = {}): OrgChartUser => ({
  id,
  managerId,
  managerHidden: false,
  firstName: id,
  lastName: null,
  email: `${id}@example.com`,
  avatarUrl: null,
  status: "ACTIVE",
  jobName: null,
  department: null,
  teams: [],
  office: null,
  legalEntity: null,
  startDate: null,
  canChangeManager: false,
  ...extra,
});

describe("buildOrgForest", () => {
  it("puts the biggest tree first and people alone in the No manager group", () => {
    const forest = buildOrgForest([
      person("ceo", null),
      person("cto", "ceo"),
      person("dev", "cto"),
      person("lone", null),
      person("lead", null),
      person("intern", "lead"),
    ]);

    expect(forest.trees.map((t) => t.id)).toEqual(["ceo", "lead"]);
    expect(forest.noManager.map((u) => u.id)).toEqual(["lone"]);
  });

  it("keeps somebody whose manager is withheld out of the No manager group", () => {
    const forest = buildOrgForest([person("ceo", null), person("a", "ceo"), person("b", null, { managerHidden: true })]);

    expect(forest.trees.map((t) => t.id)).toEqual(["ceo", "b"]);
    expect(forest.noManager).toEqual([]);
  });

  it("draws everyone once even when the data loops", () => {
    const forest = buildOrgForest([person("a", "b"), person("b", "a")]);

    const ids: string[] = [];
    const walk = (n: OrgTreeNode) => {
      ids.push(n.id);
      n.children.forEach(walk);
    };
    forest.trees.forEach(walk);
    expect(ids.sort()).toEqual(["a", "b"]);
  });
});

describe("canBeManagerOf", () => {
  const forest = buildOrgForest([person("ceo", null), person("cto", "ceo"), person("dev", "cto")]);

  it("refuses the person, their own branch and the manager they already have", () => {
    expect(canBeManagerOf(forest, "cto", "cto")).toBe(false);
    expect(canBeManagerOf(forest, "cto", "dev")).toBe(false);
    expect(canBeManagerOf(forest, "cto", "ceo")).toBe(false);
    expect(canBeManagerOf(forest, "dev", "ceo")).toBe(true);
  });
});

describe("canLoseManager", () => {
  it("lets a drop on No manager take a manager away, seen or withheld, and refuses one who has none", () => {
    expect(canLoseManager(person("dev", "cto"))).toBe(true);
    expect(canLoseManager(person("b", null, { managerHidden: true }))).toBe(true);
    expect(canLoseManager(person("ceo", null))).toBe(false);
    expect(canLoseManager(undefined)).toBe(false);
  });
});
