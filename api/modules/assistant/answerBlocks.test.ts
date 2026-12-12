/**
 * @jest-environment node
 */
import { blocksFor, partialOf, type ToolRun } from "./answerBlocks";

const ctx = { personId: "me", today: "2026-12-10" };

describe("an answer's blocks", () => {
  it("draws a person's requests with their name from the search that found them, and counts a withheld one", () => {
    const runs: ToolRun[] = [
      { name: "search_people", input: {}, value: { people: [{ id: "p1", name: "Anna Lee", avatarUrl: "https://x/anna.png" }], total: 1, truncated: false } },
      {
        name: "list_time_off_requests",
        input: { personId: "p1" },
        value: {
          items: [
            { id: "r1", personId: "p1", policyName: "Annual leave", policyColor: "ocean", startDate: "2026-12-14", endDate: "2026-12-18" },
            { id: "r2", personId: "p1", policyName: "withheldHealthData", startDate: "2026-12-21", endDate: "2026-12-21" },
          ],
          total: 2,
          truncated: false,
        },
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_time_off_requests" }] }, runs, ctx);
    expect(block).toMatchObject({
      kind: "people",
      hidden: 1,
      rows: [{ name: "Anna Lee", avatarUrl: "https://x/anna.png", line: "Annual leave", dot: "ocean", value: { kind: "dates", start: "2026-12-14", end: "2026-12-18" } }],
      place: { kind: "calendar" },
    });
  });

  it("draws who is away from the company-wide read, its total for Show all and the same week on the calendar", () => {
    const items = Array.from({ length: 7 }, (_, i) => ({
      personId: `p${i}`,
      personName: `Person ${i}`,
      policyName: i === 6 ? "withheldHealthData" : "Annual leave",
      policyColor: i === 6 ? null : "ocean",
      startDate: "2026-12-14",
      endDate: "2026-12-16",
    }));
    const runs: ToolRun[] = [
      {
        name: "list_whos_out",
        input: { from: "2026-12-14", to: "2026-12-20" },
        value: { items, total: 7, truncated: false, people: 7, calendarHref: "/calendar?scale=week&from=2026-12-14" },
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_whos_out" }] }, runs, ctx);
    expect(block).toMatchObject({ kind: "people", total: 7, place: { kind: "calendar", href: "/calendar?scale=week&from=2026-12-14" } });
    const rows = block.kind === "people" ? block.rows : [];
    expect(rows[0]).toMatchObject({ name: "Person 0", line: "Annual leave", dot: "ocean", value: { kind: "dates", start: "2026-12-14", end: "2026-12-16" } });
    // Sick leave the model may not know is still an absence, said without its kind.
    expect(rows[6]).toMatchObject({ name: "Person 6", line: null, dot: null });
  });

  it("shows only the rows the model picked, and never a refused result", () => {
    const runs: ToolRun[] = [
      { name: "list_my_tasks", input: {}, value: { items: [{ id: "t1", title: "Sign" }, { id: "t2", title: "Plan" }], total: 2 } },
      { name: "get_person", input: { personId: "x" }, value: { error: { message: "No." } } },
    ];
    const blocks = blocksFor({ blocks: [{ source: "list_my_tasks", ids: ["t2"] }, { source: "get_person" }] }, runs, ctx);
    expect(blocks).toEqual([{ kind: "tasks", rows: [{ title: "Plan", about: null, due: null, late: false }], total: 1, place: { kind: "tasks", href: "/tasks" } }]);
  });

  it("draws a report without groups as its figures, with the day they are as of", () => {
    const runs: ToolRun[] = [
      {
        name: "run_report",
        input: {},
        value: {
          shape: "AGGREGATE",
          columns: [{ key: "headcount", label: "people", kind: "MEASURE" }],
          rows: [],
          totals: { group: [], values: { headcount: 0 } },
        },
      },
    ];
    expect(blocksFor({ blocks: [{ source: "run_report" }] }, runs, ctx)).toEqual([
      { kind: "number", figures: [{ value: 0, label: "people" }], asOf: "2026-12-10", from: null, to: null, place: { kind: "report", href: "/reports" } },
    ]);
  });

  it("folds the smaller groups of a bar chart into Other", () => {
    const rows = ["A", "B", "C", "D", "E", "F", "G"].map((label, i) => ({ group: [{ label }], values: { n: 10 - i } }));
    const runs: ToolRun[] = [
      { name: "run_report", input: {}, value: { columns: [{ key: "g", label: "Dept", kind: "DIMENSION" }, { key: "n", label: "People", kind: "MEASURE" }], rows } },
    ];
    const [chart] = blocksFor({ blocks: [{ source: "run_report", chart: "bar" }] }, runs, ctx);
    expect(chart).toMatchObject({ kind: "chart", chart: "bar", points: [{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }, { label: "E" }], other: 9 });
  });

  it("keeps a holiday list to the days still ahead", () => {
    const runs: ToolRun[] = [
      {
        name: "list_public_holidays",
        input: { year: 2026 },
        value: { items: [{ name: "Past", date: "2026-05-01" }, { name: "Christmas Day", date: "2026-12-25", dayPart: "FULL_DAY" }] },
      },
    ];
    expect(blocksFor({ blocks: [{ source: "list_public_holidays" }] }, runs, ctx)).toMatchObject([
      { kind: "dates", rows: [{ name: "Christmas Day", date: "2026-12-25", halfDay: false }] },
    ]);
  });

  it("opens a page only with a view it has, and offers choices only in twos or threes", () => {
    const blocks = blocksFor({ page: { page: "calendar", view: "byTeam" }, choices: ["Only one"] }, [], ctx);
    expect(blocks).toEqual([{ kind: "page", page: "calendar", view: null, href: "/calendar" }]);
    const chart = blocksFor({ page: { page: "orgChart", view: "byTeam" }, choices: ["Anna Lee", "Anna Berg"], choicesArePeople: true }, [], ctx);
    expect(chart).toEqual([
      { kind: "page", page: "orgChart", view: "byTeam", href: "/organization/chart?view=teams" },
      { kind: "choices", choices: [{ label: "Anna Lee", person: true }, { label: "Anna Berg", person: true }] },
    ]);
  });

  it("names the reader's own balance as theirs and neither names nor counts their withheld policy", () => {
    const runs: ToolRun[] = [
      {
        name: "get_time_off_balances",
        input: { personId: "me" },
        value: {
          items: [
            { policyName: "Annual leave", policyColor: "ocean", periodEnd: "2026-12-31", current: 24, pending: 3 },
            { policyName: "withheldHealthData", current: 5, pending: 0 },
          ],
        },
      },
    ];
    expect(blocksFor({ blocks: [{ source: "get_time_off_balances" }] }, runs, ctx)).toEqual([
      {
        kind: "balance",
        rows: [{ name: "Annual leave", dot: "ocean", until: "2026-12-31", left: 24 }],
        pending: { days: 3, policy: "Annual leave" },
        hidden: 0,
        place: { kind: "myTimeOff", href: "/organization/people/me/time-off", name: null },
      },
    ]);
  });

  it("keeps what could not be checked as one line, and nothing when it is blank", () => {
    expect(partialOf({ partial: "  Sick leave isn’t included:\n it is private. " })).toBe("Sick leave isn’t included: it is private.");
    expect(partialOf({ partial: "   " })).toBeNull();
    expect(partialOf({})).toBeNull();
    expect(partialOf({ partial: "x".repeat(500) })?.length).toBe(200);
  });
});
