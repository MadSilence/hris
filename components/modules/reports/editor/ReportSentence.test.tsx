import { render } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { emptySettings, type EditorSettings } from "./editorModel";
import { ReportSentence } from "./ReportSentence";
import { useEditorWords } from "./useEditorWords";

const TODAY = "2026-12-23";
const system = (id: string, label: string, type: string, extra: object = {}) =>
  ({ id, key: id, label, type, isSystem: true, configurable: false, viewScopes: ["COMPANY"], ...extra }) as unknown as FieldDTO;
const own = (id: string, label: string, type: string, extra: object = {}) => ({ ...system(id, label, type, extra), isSystem: false });

const FIELDS: FieldDTO[] = [
  system("sys:department", "Department", "REFERENCE", { valueSource: "departments" }),
  system("sys:office", "Office", "REFERENCE", { valueSource: "offices" }),
  system("sys:role", "Roles", "REFERENCE", { valueSource: "roles", cardinality: "MANY" }),
  system("sys:manager", "Manager", "REFERENCE", { valueSource: "people" }),
  system("sys:hire_date", "Hire date", "DATE"),
  system("sys:email", "Email", "TEXT"),
  system("sys:pronouns", "Pronouns", "SELECT", { options: [{ id: "THEY", value: "they/them" }] }),
  own("attr:size", "T-shirt size", "SELECT", { options: [{ id: "opt:m", value: "M" }] }),
  own("attr:score", "Score", "NUMBER"),
];
let fields: { data?: FieldDTO[] } = { data: FIELDS };
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({ useUserFields: () => fields }));

const names: Record<string, { id: string; label: string }[]> = {
  departments: ["Engineering", "Sales", "Design", "Legal", "People"].map((label) => ({ id: label.toLowerCase(), label })),
  offices: [{ id: "vno", label: "Vilnius" }],
  roles: [{ id: "admin", label: "Admin" }],
};
let read = { isLoading: false, isRead: true };
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  REFERENCE_ENDPOINTS: { departments: "/d", offices: "/o", roles: "/r" },
  useReferenceOptions: (source?: string) => ({
    options: [],
    known: read.isRead ? names[source ?? ""] ?? [] : [],
    hasEndpoint: Boolean(source && names[source]),
    ...read,
  }),
}));
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id === "u1" ? { firstName: "Anna", lastName: "Berg" } : undefined, isLoading: false }),
}));

const LIST = partialMock<ReportDefinition>({ dataset: "PEOPLE", shape: "TABLE", time: { mode: "LIVE" } });

const Sentence = ({ settings, base }: { settings: EditorSettings; base: ReportDefinition | null }) => (
  <ReportSentence settings={settings} base={base} words={useEditorWords([])} today={TODAY} />
);
const sentence = (filters: FilterDTO[], base: ReportDefinition | null = LIST, patch: Partial<EditorSettings> = {}) => {
  const settings = { ...emptySettings(TODAY), people: { some: filters.length > 0, filters, includeInactive: false }, ...patch };
  const { container, unmount } = render(<Sentence settings={settings} base={base} />);
  const text = container.textContent;
  unmount();
  return text;
};
const list = (...filters: FilterDTO[]) => sentence(filters)?.replace(/^List people whose /, "").replace(/, today\.$/, "");

describe("ReportSentence", () => {
  beforeEach(() => {
    fields = { data: FIELDS };
    read = { isLoading: false, isRead: true };
  });

  it("a list says who it lists and when, never what to count", () => {
    expect(sentence([])).toBe("List everyone, today.");
    expect(sentence([{ field: "sys:department", op: "eq", value: "engineering" }])).toBe("List people whose department is Engineering, today.");
  });

  it("a list of people says the day picked, a list of changes the period", () => {
    const { when } = emptySettings(TODAY);
    expect(sentence([], LIST, { when: { ...when, day: "DATE", date: "2025-12-31" } })).toBe("List everyone, as of 31 Dec 2025.");
    const changes = { ...LIST, shape: "CHANGES" } as unknown as ReportDefinition;
    expect(sentence([], changes, { when: { ...when, kind: "PERIOD", period: "THIS_YEAR" } })).toBe("List changes for everyone, this year.");
  });

  it("a date written against today reads in words", () => {
    expect(list({ field: "sys:hire_date", op: "between", value: "TODAY", valueTo: "TODAY+P30D" })).toBe("hire date is between today and 30 days from now");
    expect(list({ field: "sys:hire_date", op: "before", value: "TODAY-P1M" })).toBe("hire date is before 1 month ago");
    expect(list({ field: "sys:hire_date", op: "after", value: "END_OF_LAST_YEAR" })).toBe("hire date is after the end of last year");
    expect(list({ field: "sys:hire_date", op: "after", value: "START_OF_THIS_YEAR+P2W" })).toBe("hire date is after 2 weeks after the start of this year");
  });

  it("a blank report still asks what to count", () => {
    expect(sentence([], null)).toBe("Show what to count.");
  });

  it("a counted report names its conditions too", () => {
    expect(
      sentence([{ field: "sys:department", op: "eq", value: "sales" }], null, { measure: { dataset: "PEOPLE", id: "headcount" } }),
    ).toMatch(/^Show headcount for people whose department is Sales, .+\.$/);
  });

  it.each<[FilterDTO, string]>([
    [{ field: "sys:department", op: "neq", value: "sales" }, "department is not Sales"],
    [{ field: "sys:department", op: "neq", value: "sales", includeEmpty: true }, "department is not Sales or is empty"],
    [{ field: "sys:department", op: "in", values: ["sales", "legal"] }, "department is Sales or Legal"],
    [{ field: "sys:department", op: "not_in", values: ["sales", "legal"] }, "department is not Sales or Legal"],
    [{ field: "sys:department", op: "in_subtree", values: ["sales"] }, "department is Sales or below"],
    [{ field: "sys:department", op: "is_empty" }, "department is empty"],
    [{ field: "sys:department", op: "is_not_empty" }, "department is not empty"],
    [{ field: "sys:role", op: "has_any", values: ["admin"] }, "role includes Admin"],
    [{ field: "sys:role", op: "not_has_any", values: ["admin"] }, "role does not include Admin"],
    [{ field: "sys:manager", op: "eq", value: "u1" }, "manager is Anna Berg"],
    [{ field: "sys:manager", op: "eq", value: "gone" }, "manager is a person"],
    [{ field: "sys:hire_date", op: "before", value: "2025-01-01" }, "hire date is before 1 Jan 2025"],
    [{ field: "sys:hire_date", op: "after", value: "2025-01-01" }, "hire date is after 1 Jan 2025"],
    [{ field: "sys:hire_date", op: "between", value: "2025-01-01", valueTo: "2025-06-30" }, "hire date is between 1 Jan 2025 and 30 Jun 2025"],
    [{ field: "sys:email", op: "contains", value: "acme" }, "email contains “acme”"],
    [{ field: "sys:email", op: "starts_with", value: "a" }, "email starts with “a”"],
    [{ field: "sys:pronouns", op: "eq", value: "THEY" }, "pronouns are they/them"],
    [{ field: "attr:size", op: "eq", value: "opt:m" }, "T-shirt size is M"],
    [{ field: "attr:score", op: "gt", value: "4" }, "Score is more than 4"],
    [{ field: "attr:score", op: "gte", value: "4" }, "Score is at least 4"],
    [{ field: "attr:score", op: "lt", value: "4" }, "Score is less than 4"],
    [{ field: "attr:score", op: "lte", value: "4" }, "Score is at most 4"],
  ])("%j", (filter, words) => {
    expect(list(filter)).toBe(words);
  });

  it("several conditions are joined, a long list of values is cut", () => {
    expect(
      list({ field: "sys:department", op: "eq", value: "sales" }, { field: "sys:office", op: "eq", value: "vno" }),
    ).toBe("department is Sales and office is Vilnius");
    expect(list({ field: "sys:department", op: "in", values: ["engineering", "sales", "design", "legal", "people"] })).toMatch(
      /^department is Engineering, Sales, Design,? or 2 more$/,
    );
  });

  it("an id never shows: a deleted value, a deleted field, a list on its way or closed to the reader", () => {
    expect(list({ field: "sys:department", op: "in", values: ["x1", "x2"] })).toBe("department is a deleted value");
    expect(list({ field: "attr:size", op: "eq", value: "opt:gone" })).toBe("T-shirt size is a deleted value");
    expect(list({ field: "attr:gone", op: "eq", value: "x1" })).toBe("deleted or hidden field is a value you can’t see");
    expect(list({ field: "sys:manager_secret", op: "eq", value: "x1" })).toBe("hidden field is a value you can’t see");
    read = { isLoading: true, isRead: false };
    expect(list({ field: "sys:department", op: "eq", value: "sales" })).toBe("department is …");
    read = { isLoading: false, isRead: false };
    expect(list({ field: "sys:department", op: "eq", value: "sales" })).toBe("department is a value you can’t see");
    fields = {};
    expect(sentence([{ field: "sys:department", op: "eq", value: "sales" }])).toBe("List some people, today.");
  });
});
