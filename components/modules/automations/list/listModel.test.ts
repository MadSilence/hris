import { agentMatchesStatus, EMPTY_FILTERS, filterAutomations, isFiltered, isPausedOwner, menuFor, pauseFixFor } from "./listModel";
import { summary } from "./testSummary";

describe("the ⋯ menu per status", () => {
  it.each([
    ["ACTIVE", 3, ["edit", "duplicate", "turnOff", "runHistory", "changeOwner", "archive"]],
    ["PAUSED", 3, ["edit", "duplicate", "turnOn", "runHistory", "changeOwner", "archive"]],
    ["DRAFT", 0, ["edit", "duplicate", "changeOwner", "delete"]],
    ["ARCHIVED", 94, ["unarchive", "duplicate", "runHistory"]],
  ] as const)("%s", (status, runs, items) => {
    expect(menuFor(summary({ status, runs }))).toEqual(items);
  });

  it("archives a draft that has run instead of deleting it", () => {
    expect(menuFor(summary({ status: "DRAFT", runs: 2 }))).toEqual(["edit", "duplicate", "changeOwner", "archive"]);
  });

  it("offers a holiday calendar's binding its history alone", () => {
    expect(menuFor(summary({ origin: "SYSTEM" }))).toEqual(["runHistory"]);
  });
});

describe("the paused card's one button", () => {
  const paused = (reason: "MANUAL" | "OWNER_LEFT" | "OWNER_LACKS_RIGHT" | "TARGET_GONE") =>
    summary({ status: "PAUSED", pause: { reason, by: null, at: null, detail: null, stepId: "s2" } });

  it.each([
    ["OWNER_LEFT", "makeMeOwner"],
    ["OWNER_LACKS_RIGHT", "makeMeOwner"],
    ["TARGET_GONE", "fixStep"],
    ["MANUAL", "turnOn"],
  ] as const)("%s → %s", (reason, fix) => {
    expect(pauseFixFor(paused(reason))).toBe(fix);
  });

  it("is absent on a card that is not paused", () => {
    expect(pauseFixFor(summary())).toBeNull();
    expect(pauseFixFor(summary({ status: "DRAFT" }))).toBeNull();
  });

  it("offers a draft whose owner left to whoever finds it", () => {
    expect(pauseFixFor(summary({ status: "DRAFT", ownerGone: true }))).toBe("makeMeOwner");
  });

  // The server refuses the owner who lost the right, so they are offered nothing.
  it("is not offered to the owner whose missing right paused it", () => {
    const lacking = summary({
      status: "PAUSED",
      owner: { id: "hudson", name: "Hudson Thompson" },
      pause: { reason: "OWNER_LACKS_RIGHT", by: null, at: null, detail: null, stepId: null },
    });

    expect(pauseFixFor(lacking, "hudson")).toBeNull();
    expect(isPausedOwner(lacking, "hudson")).toBe(true);
    expect(pauseFixFor(lacking, "admin")).toBe("makeMeOwner");
    expect(isPausedOwner(lacking, "admin")).toBe(false);
  });
});

describe("the filters", () => {
  const list = [
    summary({ id: "a", name: "Welcome email", status: "ACTIVE", trigger: { type: "PERSON_HIRED" } }),
    summary({ id: "b", name: "Long time off approval", status: "PAUSED", trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" } }),
    summary({ id: "c", name: "Sick day notice", status: "DRAFT", trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" } }),
    summary({ id: "d", name: "Laptop order", status: "ACTIVE", trigger: { type: "DATE_OFFSET", field: "FIXED" } }),
  ];

  it("keeps no flow for Agents: the server keeps flows only", () => {
    expect(filterAutomations(list, { ...EMPTY_FILTERS, kind: "AGENT" })).toEqual([]);
    expect(filterAutomations(list, { ...EMPTY_FILTERS, kind: "FLOW" })).toHaveLength(4);
  });

  it("searches the name, case aside", () => {
    expect(filterAutomations(list, { ...EMPTY_FILTERS, q: "LAPTOP" }).map((a) => a.id)).toEqual(["d"]);
  });

  it("keeps the cards of the status picked, and counts it as a filter", () => {
    expect(filterAutomations(list, { ...EMPTY_FILTERS, status: "ACTIVE" }).map((a) => a.id)).toEqual(["a", "d"]);
    expect(filterAutomations(list, { ...EMPTY_FILTERS, status: "PAUSED" }).map((a) => a.id)).toEqual(["b"]);
    expect(filterAutomations(list, { ...EMPTY_FILTERS, status: "DRAFT", q: "sick" }).map((a) => a.id)).toEqual(["c"]);
    expect(isFiltered({ ...EMPTY_FILTERS, status: "DRAFT" })).toBe(true);
  });

  it("reads an agent as on or paused, never a draft", () => {
    expect(agentMatchesStatus("on", "ACTIVE")).toBe(true);
    expect(agentMatchesStatus("paused", "ACTIVE")).toBe(false);
    expect(agentMatchesStatus("paused", "PAUSED")).toBe(true);
    expect(agentMatchesStatus("on", "DRAFT")).toBe(false);
    expect(agentMatchesStatus("paused", "ALL")).toBe(true);
  });

  it("puts a fresh duplicate first", () => {
    expect(filterAutomations(list, EMPTY_FILTERS, "c").map((a) => a.id)).toEqual(["c", "a", "b", "d"]);
  });
});
