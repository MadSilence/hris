/**
 * @jest-environment node
 */
import type { OperationAnswers } from "@/api/modules/operations/answers";
import type { OperationError } from "@/api/modules/operations/operation";
import type { FilterDTO } from "@/models/user/fields";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import { blocksFor, partialOf } from "./answerBlocks";

type Part<T> = T extends readonly (infer E)[] ? Part<E>[] : T extends object ? { [K in keyof T]?: Part<T[K]> } : T;
/** A tool's answer, of which a test writes what it needs: a field the operation does not answer with does not compile. */
type ToolRun = { [N in keyof OperationAnswers]: { name: N; input: unknown; value: Part<OperationAnswers[N]> | OperationError } }[keyof OperationAnswers];

const ctx = { personId: "me", today: "2026-12-10" };

describe("an answer's blocks", () => {
  it("opens People on the people the search found: a department there is its branch, as the search took it", () => {
    const branch: FilterDTO[] = [{ field: "sys:department", op: "in_subtree", values: ["eng"], value: null }];
    const runs: ToolRun[] = [
      {
        name: "search_people",
        input: { filters: ["sys:department in eng"] },
        value: { people: [{ id: "p1", name: "Anna Lee" }], total: 24, truncated: true, appliedFilters: branch },
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "search_people" }] }, runs, ctx);
    expect(block).toMatchObject({ place: { kind: "people", href: `/organization/people?f=${encodeURIComponent(JSON.stringify(branch))}` } });
  });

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
      { name: "run_report", input: {}, value: { columns: [{ key: "g", label: "Dept", kind: "DIMENSION" }, { key: "n", label: "People", kind: "MEASURE", additive: true }], rows } },
    ];
    const [chart] = blocksFor({ blocks: [{ source: "run_report", chart: "bar" }] }, runs, ctx);
    expect(chart).toMatchObject({ kind: "chart", chart: "bar", points: [{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }, { label: "E" }], other: 9 });
  });

  const report = (measure: Record<string, unknown>, values: unknown[], more: Record<string, unknown> = {}): ToolRun[] => [
    {
      name: "run_report",
      input: {},
      value: {
        shape: "AGGREGATE",
        columns: [{ key: "g", label: "Office", kind: "DIMENSION" }, { key: "m", kind: "MEASURE", ...measure }],
        rows: values.map((m, i) => ({ group: [{ label: `G${i + 1}` }], values: { m } })),
        totalRows: values.length,
        ...more,
      },
    } as unknown as ToolRun,
  ];
  const drawn = (runs: ToolRun[], chart?: "bar" | "donut") => blocksFor({ blocks: [{ source: "run_report", chart }] }, runs, ctx)[0];

  it("never adds up averages: eight offices' tenure is the five longest, of eight, and no ring", () => {
    const tenure = report({ label: "Average tenure, years", additive: false }, [1, 2, 3, 4, 5, 6, 7, 8]);
    const bars = { kind: "chart", chart: "bar", other: null, groups: 8, points: [{ value: 8 }, { value: 7 }, { value: 6 }, { value: 5 }, { value: 4 }] };
    expect(drawn(tenure, "bar")).toMatchObject(bars);
    expect(drawn(tenure, "donut")).toMatchObject(bars);
  });

  it("counts the groups cut from the answer in Other, and draws no Other when a figure is hidden", () => {
    const people = { label: "People", additive: true };
    expect(drawn(report(people, [9, 8, 7, 6], { totalRows: 30, cutSums: { m: 40 } }), "donut")).toMatchObject({ chart: "donut", points: [{ value: 9 }, { value: 8 }], other: 53 });
    expect(drawn(report(people, [9, 8, 7, 6], { totalRows: 30, cutSums: { m: null } }), "donut")).toMatchObject({ chart: "bar", other: null, groups: 30 });
    expect(drawn(report(people, [9, 8, 7, "notVisibleToYou"]), "donut")).toMatchObject({ chart: "bar", other: null });
  });

  it("a rate carries its unit", () => {
    const rate = { label: "Turnover rate", percent: true, additive: false };
    expect(drawn(report(rate, [12.3, 4]), "bar")).toMatchObject({ unit: "percent" });
    expect(drawn(report(rate, [12.3, 4]))).toMatchObject({ kind: "table", columns: [{}, { unit: "percent" }] });
  });

  it("pay in two currencies is a table with both amounts, and in one a chart in it", () => {
    const pay = { label: "Monthly salaries", additive: true };
    const two = [[{ currency: "EUR", amount: 900 }, { currency: "PLN", amount: 4000 }], [{ currency: "EUR", amount: 500 }]];
    expect(drawn(report(pay, two), "bar")).toMatchObject({ kind: "table", rows: [["G1", two[0]], ["G2", two[1]]] });
    expect(drawn(report(pay, [[{ currency: "EUR", amount: 900 }], [{ currency: "EUR", amount: 500 }]]), "bar")).toMatchObject({
      kind: "chart", unit: "money", currency: "EUR", points: [{ value: 900 }, { value: 500 }],
    });
  });

  it("a pay figure is one per currency", () => {
    const runs: ToolRun[] = [
      { name: "run_report", input: {}, value: { shape: "AGGREGATE", columns: [{ key: "m", label: "Monthly salaries", kind: "MEASURE" }], rows: [], totals: { values: { m: [{ currency: "EUR", amount: 900 }, { currency: "PLN", amount: 4000 }] } } } },
    ];
    expect(drawn(runs)).toMatchObject({ kind: "number", figures: [{ value: 900, unit: "money", currency: "EUR" }, { value: 4000, currency: "PLN" }] });
  });

  it("keeps a holiday list to the days still ahead", () => {
    const runs: ToolRun[] = [
      {
        name: "list_public_holidays",
        input: { year: 2026 },
        value: { items: [{ name: "Past", date: "2026-05-01" }, { name: "Christmas Day", date: "2026-12-25", dayPart: PublicHolidayDayPart.FullDay }] },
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

  it("opens a role by the name a tool read, at the part asked for, and a role nobody read as the list of roles", () => {
    const runs: ToolRun[] = [{ name: "get_role", input: {}, value: { roles: { items: [{ id: "r1", name: "Team lead" }] } } }];
    expect(blocksFor({ page: { page: "role", id: "r1", view: "profileFields" } }, runs, ctx)).toEqual([
      { kind: "page", page: "role", view: "profileFields", name: "Team lead", href: "/settings/people/roles/r1?tab=field-access" },
    ]);
    expect(blocksFor({ page: { page: "role", id: "made-up" } }, runs, ctx)).toEqual([
      { kind: "page", page: "roles", view: null, href: "/settings/people/roles" },
    ]);
    expect(blocksFor({ page: { page: "roles", view: "compare" } }, [], ctx)).toMatchObject([{ href: "/settings/people/roles?tab=compare" }]);
    expect(blocksFor({ page: { page: "handbook" } }, [], ctx)).toMatchObject([{ href: "/hub/handbook" }]);
    expect(blocksFor({ page: { page: "handbook", view: "trash" } }, [], ctx)).toMatchObject([{ view: "trash", href: "/hub/handbook?view=trash" }]);
    expect(blocksFor({ page: { page: "forms", view: "archived" } }, [], ctx)).toMatchObject([{ view: "archived", href: "/forms?view=archived" }]);
    expect(blocksFor({ page: { page: "reviews", view: "archived" } }, [], ctx)).toMatchObject([{ href: "/reviews/forms?view=archived" }]);
    // Forms have no trash: the page opens as it is.
    expect(blocksFor({ page: { page: "forms", view: "trash" } }, [], ctx)).toMatchObject([{ view: null, href: "/forms" }]);
    const archivedIn = (setting: "teams" | "processTemplates" | "rolesAccess" | "logs") =>
      blocksFor({ page: { page: "setting", setting, view: "archived" } }, [], ctx);
    expect(archivedIn("teams")).toMatchObject([{ view: "archived", href: "/settings/general/teams?view=archived" }]);
    expect(archivedIn("processTemplates")).toMatchObject([{ href: "/processes?tab=templates&view=archived" }]);
    expect(archivedIn("rolesAccess")).toMatchObject([{ page: "roles", href: "/settings/people/roles?view=archived" }]);
    expect(archivedIn("logs")).toMatchObject([{ view: null, href: "/settings/admin/logs" }]);
    expect(blocksFor({ page: { page: "documents", view: "trash" } }, [], ctx)).toMatchObject([{ view: "trash", href: "/documents?view=trash" }]);
    expect(blocksFor({ page: { page: "hubPosts" } }, [], ctx)).toMatchObject([{ href: "/hub/manage/posts" }]);
    expect(blocksFor({ page: { page: "setting", setting: "dataPrivacy" } }, [], ctx)).toMatchObject([{ href: "/settings/people/data-privacy" }]);
    const read = [{ name: "search_people", input: {}, value: { people: [{ id: "p9", name: "Jonas Frei" }], total: 1, truncated: false } }];
    expect(blocksFor({ page: { page: "person", id: "p9", view: "documents" } }, read, ctx)).toMatchObject([{ page: "person", view: "documents", name: "Jonas Frei", href: "/organization/people/p9/documents" }]);
    expect(blocksFor({ page: { page: "setting", setting: "logs" } }, [], ctx)).toMatchObject([{ setting: "logs", href: "/settings/admin/logs" }]);
  });

  it("shows who has a role, with the way to its people", () => {
    const people = { total: 1, items: [{ id: "u1", name: "Lena Berg", avatarUrl: null }] };
    const runs: ToolRun[] = [{ name: "get_role", input: { roleId: "r1" }, value: { id: "r1", name: "Admin", people } }];
    expect(blocksFor({ blocks: [{ source: "get_role" }] }, runs, ctx)).toMatchObject([
      { kind: "people", rows: [{ name: "Lena Berg" }], total: 1, place: { kind: "rolePeople", name: "Admin", href: "/settings/people/roles/r1?tab=people" } },
    ]);
  });

  it("lists the help articles read, and one only found when it is picked", () => {
    const article = (slug: string) => ({ slug, title: slug, summary: "" });
    const runs: ToolRun[] = [
      { name: "search_help", input: {}, value: { results: [article("found"), article("read")] } },
      { name: "read_help_article", input: {}, value: article("read") },
    ];
    expect(blocksFor({ blocks: [{ source: "search_help" }] }, runs, ctx)).toMatchObject([{ rows: [{ slug: "read" }] }]);
    expect(blocksFor({ blocks: [{ source: "search_help", ids: ["found"] }] }, runs, ctx)).toMatchObject([{ rows: [{ slug: "found" }] }]);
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

describe("the blocks of the reads behind the suggested questions", () => {
  const cutOf = <T,>(items: T[]) => ({ items, total: items.length, truncated: false });

  it("lists expiring and expired documents by whose they are, with the day each expires", () => {
    const runs: ToolRun[] = [
      {
        name: "list_expiring_documents",
        input: {},
        value: cutOf([
          { documentId: "d1", name: "Work permit.pdf", category: null, personId: "p1", personName: "Kasper Andersen", expiresOn: "2026-12-05", expiryState: "EXPIRED" },
          { documentId: "d2", name: "Passport copy.pdf", category: "Identity", personId: "p2", personName: "Tereza Nováková", expiresOn: "2027-01-01", expiryState: "EXPIRING" },
        ]),
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_expiring_documents" }] }, runs, ctx);
    expect(block).toMatchObject({
      kind: "people",
      total: 2,
      rows: [
        { id: "p1", name: "Kasper Andersen", line: "Work permit.pdf", value: { kind: "dates", start: "2026-12-05" } },
        { id: "p2", name: "Tereza Nováková", line: "Passport copy.pdf · Identity", value: { kind: "dates", start: "2027-01-01" } },
      ],
    });
  });

  it("names whose each scheduled change is, soonest first", () => {
    const runs: ToolRun[] = [
      {
        name: "list_scheduled_changes",
        input: { from: "2026-12-12", to: "2027-01-11" },
        value: cutOf([
          { personId: "p2", personName: "Zoe Park", kind: "ASSIGNMENT_START" as const, what: "office", effectiveAt: "2027-01-04", fieldId: "sys:office", value: "London Office" },
          { personId: "p1", personName: "Elena Ruiz", kind: "TERMINATION" as const, what: "termination", effectiveAt: "2026-12-18", fieldId: null, value: null },
        ]),
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_scheduled_changes" }] }, runs, ctx);
    expect(block).toMatchObject({ kind: "changes", rows: [{ person: "Elena Ruiz", effectiveAt: "2026-12-18" }, { person: "Zoe Park", value: "London Office" }] });
  });

  it("draws a team's absences without a withheld leave type", () => {
    const runs: ToolRun[] = [
      {
        name: "get_team_staffing",
        input: { teamId: "t1", from: "2026-12-14", to: "2026-12-18" },
        value: {
          teamName: "Design",
          members: 5,
          absences: cutOf([
            { personId: "p1", personName: "Anna Lee", policyName: "Annual leave", status: "APPROVED" as const, startDate: "2026-12-14", endDate: "2026-12-16" },
            { personId: "p2", personName: "Ivo Berg", policyName: "withheldHealthData", status: "APPROVED" as const, startDate: "2026-12-15", endDate: "2026-12-15" },
          ]),
        },
      },
    ];
    const [block] = blocksFor({ blocks: [{ source: "get_team_staffing" }] }, runs, ctx);
    expect(block).toMatchObject({ kind: "people", rows: [{ name: "Anna Lee", line: "Annual leave" }, { name: "Ivo Berg", line: null }], place: { kind: "calendar" } });
  });

  it("draws flow runs by the flow's name, whom it ran for and the day", () => {
    const runs: ToolRun[] = [
      { name: "list_automation_runs", input: { status: "FAILED" }, value: cutOf([{ id: "r1", automationId: "a1", automationName: "Welcome email", personName: "Anna Lee", status: "FAILED", startedAt: "2026-12-10T08:00:00" }]) },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_automation_runs" }] }, runs, ctx);
    expect(block).toMatchObject({ kind: "people", rows: [{ name: "Welcome email", line: "Anna Lee", value: { kind: "dates", start: "2026-12-10" } }] });
  });

  it("lists a person's documents with the folder when there is no category", () => {
    const runs: ToolRun[] = [
      { name: "list_person_documents", input: { personId: "p1" }, value: cutOf([{ id: "d1", name: "Contract.pdf", category: null, folder: "Contracts", expiresOn: null }]) },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_person_documents" }] }, runs, ctx);
    expect(block).toMatchObject({ kind: "people", rows: [{ name: "Contract.pdf", line: "Contracts", value: null }], place: { kind: "profile" } });
  });

  it("names each asked person's last review cycle, though the question came with ids only", () => {
    const review = (personName: string, cycleName: string) => ({ personName, ...cutOf([{ cycleId: "c", cycleName, status: "SHARED" as const, sharedAt: "2026-06-30T10:00:00" }]) });
    const runs: ToolRun[] = [
      { name: "list_person_reviews", input: { personId: "p1" }, value: review("Anna Lee", "Mid-year 2026") },
      { name: "list_person_reviews", input: { personId: "p2" }, value: review("Ivo Berg", "Annual 2025") },
    ];
    const [block] = blocksFor({ blocks: [{ source: "list_person_reviews" }] }, runs, ctx);
    expect(block).toMatchObject({
      kind: "people",
      rows: [
        { id: "p1", name: "Anna Lee", line: "Mid-year 2026", value: { kind: "dates", start: "2026-06-30" } },
        { id: "p2", name: "Ivo Berg", line: "Annual 2025" },
      ],
    });
  });
});
