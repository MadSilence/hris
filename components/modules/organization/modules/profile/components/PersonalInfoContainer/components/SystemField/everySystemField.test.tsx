import { fireEvent, render, screen, within } from "@testing-library/react";

import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { NONE_VALUE } from "@/models/select";
import type { FieldDTO } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";

import { SystemFieldEditor, SystemFieldText, SystemFieldValue, isSystemFieldEmpty } from "./SystemField";
import {
  canEditSystemField,
  changedSystemFields,
  isSystemFieldRequired,
  systemDraftOf,
  systemFieldProblem,
  systemPatchOf,
  undoSystemField,
} from "./systemDraft";
import type { SystemDraft } from "./systemFields";

jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  useReferenceOptions: (source: string) => ({ options: [{ id: `${source}-2`, label: `Other ${source}` }], isLoading: false }),
}));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  useLeaveBefore: () => ({ data: undefined }),
}));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ value, onChange, ariaLabel }: { value: string; onChange: (value: string) => void; ariaLabel?: string }) => (
    <input aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));
jest.mock("@/components/ui/Combobox", () => ({
  Combobox: ({ options, onChange, ...rest }: { options: { value: string; label: string }[]; onChange: (value: string[]) => void; "aria-label": string }) => (
    <select aria-label={rest["aria-label"]} onChange={(e) => onChange([e.target.value])}>
      <option />
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  ),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ onChange, ...rest }: { onChange: (person: PickedUser) => void; "aria-label": string }) => (
    <button type="button" aria-label={rest["aria-label"]} onClick={() => onChange({ id: "m-2", firstName: "Grace" })} />
  ),
}));

const ref = (id: string, name: string) => ({ id, name });
const bare = partialMock<User>({ id: "u1", firstName: "", lastName: "", custom: {} });

type Case = {
  id: string;
  /** The person holding a value in this field. */
  held: Partial<User>;
  shows: string;
  /** What the "it was" line says, where the tab reads the field another way. */
  plain?: string;
  /** Null for a field the form has no editor for. */
  edit: null | {
    to: string;
    sends: ReturnType<typeof systemPatchOf>;
    empty: Partial<SystemDraft>;
    /** What an emptied value sends; null where it is refused instead. */
    clears: ReturnType<typeof systemPatchOf> | null;
  };
};

const CASES: Case[] = [
  { id: "sys:first_name", held: { firstName: "Ada" }, shows: "Ada", edit: { to: "Eve ", sends: { firstName: "Eve" }, empty: { firstName: "" }, clears: null } },
  { id: "sys:last_name", held: { lastName: "King" }, shows: "King", edit: { to: "Byron", sends: { lastName: "Byron" }, empty: { lastName: " " }, clears: null } },
  { id: "sys:email", held: { email: "a@x.io" }, shows: "a@x.io", edit: { to: "b@x.io", sends: { email: "b@x.io" }, empty: { email: "" }, clears: null } },
  { id: "sys:hire_date", held: { hireDate: "2020-02-03", terminationDate: "2021-02-03" }, shows: "3 Feb 2020(1y)", plain: "3 Feb 2020", edit: { to: "2020-03-01", sends: { hireDate: "2020-03-01" }, empty: { hireDate: "" }, clears: null } },
  { id: "sys:probation_end", held: { probationEnd: "2020-02-03" }, shows: "3 Feb 2020", edit: { to: "2020-03-01", sends: { probationEnd: "2020-03-01" }, empty: { probationEnd: "" }, clears: { probationEnd: null } } },
  { id: "sys:contract_end", held: { contractEnd: "2020-02-03" }, shows: "3 Feb 2020", edit: { to: "2020-03-01", sends: { contractEnd: "2020-03-01" }, empty: { contractEnd: "" }, clears: { contractEnd: null } } },
  { id: "sys:date_of_birth", held: { dateOfBirth: "1990-02-03" }, shows: "3 Feb 1990", edit: { to: "1990-03-01", sends: { dateOfBirth: "1990-03-01" }, empty: { dateOfBirth: "" }, clears: { dateOfBirth: null } } },
  { id: "sys:preferred_name", held: { preferredName: "Addie" }, shows: "Addie", edit: { to: " Ad", sends: { preferredName: "Ad" }, empty: { preferredName: "" }, clears: { preferredName: "" } } },
  { id: "sys:pronouns", held: { pronouns: "SHE" }, shows: "she/her", edit: { to: "THEY", sends: { pronouns: "THEY" }, empty: { pronouns: NONE_VALUE }, clears: { pronouns: "" } } },
  { id: "sys:gender", held: { gender: "WOMAN" }, shows: "Woman", edit: { to: "MAN", sends: { gender: "MAN" }, empty: { gender: NONE_VALUE }, clears: { gender: "" } } },
  { id: "sys:manager", held: { manager: ref("m-1", "Charles") }, shows: "CHCharles", plain: "Charles", edit: { to: "", sends: { managerId: "m-2" }, empty: { manager: null }, clears: { managerId: null } } },
  { id: "sys:job", held: { jobId: "j-1", jobName: "Analyst" }, shows: "Analyst", edit: { to: "jobs-2", sends: { jobId: "jobs-2" }, empty: { jobId: NONE_VALUE }, clears: { jobId: null } } },
  { id: "sys:level", held: { level: ref("l-1", "Senior") }, shows: "Senior", edit: null },
  { id: "sys:office", held: { office: ref("o-1", "Berlin") }, shows: "Berlin", edit: { to: "offices-2", sends: { officeId: "offices-2" }, empty: { officeId: NONE_VALUE }, clears: { officeId: null } } },
  { id: "sys:legal_entity", held: { legalEntity: ref("e-1", "Acme UAB") }, shows: "Acme UAB", edit: { to: "legalEntities-2", sends: { legalEntityId: "legalEntities-2" }, empty: { legalEntityId: NONE_VALUE }, clears: { legalEntityId: null } } },
  { id: "sys:department", held: { department: ref("d-1", "Product") }, shows: "Product", edit: { to: "departments-2", sends: { departmentId: "departments-2" }, empty: { departmentId: NONE_VALUE }, clears: null } },
  { id: "sys:team", held: { teams: [ref("t-1", "Web"), ref("t-2", "Design")] }, shows: "WebDesign", plain: "Web, Design", edit: { to: "teams-2", sends: { teamIds: ["teams-2"] }, empty: { teamIds: [] }, clears: { teamIds: [] } } },
  { id: "sys:employment_type", held: { employmentType: "FULL_TIME" }, shows: "Full-time", edit: { to: "INTERN", sends: { employmentType: "INTERN" }, empty: { employmentType: NONE_VALUE }, clears: null } },
  { id: "sys:role", held: { roles: [ref("r-1", "Payroll"), { ...ref("r-2", "Auditor"), archived: true }] }, shows: "PayrollAuditorArchived", plain: "Payroll, Auditor", edit: null },
  { id: "sys:two_step", held: { twoStep: "ON" }, shows: "On", edit: null },
];

describe.each(CASES)("$id", ({ id, held, shows, plain, edit }) => {
  const field = partialMock<FieldDTO>({ id, label: "Label" });
  const person = { ...bare, ...held, fieldAccess: { [id]: "EDIT" as const } };
  const none = new Set<string>();

  it("reads the value it holds, and knows when it holds none", () => {
    const { container, rerender } = render(<SystemFieldText user={person} field={field} />);
    expect(container.textContent!.replace(/\s+\(/, "(")).toBe(shows);
    rerender(<SystemFieldText user={person} field={field} plain />);
    expect(container.textContent).toBe(plain ?? shows);
    expect(isSystemFieldEmpty(person, id)).toBe(false);
    expect(isSystemFieldEmpty(bare, id)).toBe(true);
  });

  if (!edit) {
    it("has no editor, whatever the server grants", () => {
      expect(canEditSystemField(person, id)).toBe(false);
      const { container } = render(<SystemFieldEditor user={person} field={field} draft={systemDraftOf(person)} onDraftChange={jest.fn()} />);
      expect(container).toBeEmptyDOMElement();
    });
    return;
  }

  it("writes what is typed under its label, and puts it back", () => {
    let draft = systemDraftOf(person);
    render(<SystemFieldEditor user={person} field={field} draft={draft} onDraftChange={(update) => { draft = update(draft); }} />);
    const editor = screen.getByLabelText("Label");
    if (editor.tagName === "BUTTON") fireEvent.click(editor);
    else fireEvent.change(editor, { target: { value: edit.to } });

    expect(changedSystemFields(person, draft)).toEqual([id]);
    expect(systemPatchOf(person, draft)).toEqual(edit.sends);
    expect(systemPatchOf({ ...person, fieldAccess: { [id]: "VIEW" } }, draft)).toEqual({});
    expect(undoSystemField(person, draft, id)).toEqual(systemDraftOf(person));
  });

  it("empties, or says it cannot be", () => {
    const emptied = { ...systemDraftOf(person), ...edit.empty };
    expect(isSystemFieldRequired(id, none)).toBe(edit.clears === null);
    expect(systemFieldProblem(person, emptied, id, none)).toBe(edit.clears === null ? "cannotClear" : null);
    if (edit.clears) expect(systemPatchOf(person, emptied)).toEqual(edit.clears);
    expect(systemFieldProblem(person, emptied, id, new Set([id]))).toBe("cannotClear");
    expect(systemFieldProblem(bare, systemDraftOf(bare), id, new Set([id]))).toBeNull();
  });
});

it.each([
  ["sys:job", { jobId: "j-1", jobName: "Analyst" }, true],
  ["sys:office", { office: ref("o-1", "Berlin") }, true],
  ["sys:legal_entity", { legalEntity: ref("e-1", "Acme UAB") }, true],
  ["sys:department", { department: ref("d-1", "Product") }, false],
])("%s keeps what is held on offer; none is offered: %s", (id, held, offersNone) => {
  const person = { ...bare, ...held };
  render(<SystemFieldEditor user={person} field={partialMock<FieldDTO>({ id, label: "Label" })} draft={systemDraftOf(person)} onDraftChange={jest.fn()} />);
  const offered = within(screen.getByLabelText("Label")).getAllByRole("option").map((o) => (o as HTMLOptionElement).value);
  expect(offered.includes(NONE_VALUE)).toBe(offersNone);
  expect(screen.getByLabelText("Label")).toHaveValue(Object.values(systemDraftOf(person)).find((v) => /^[joed]-1$/.test(String(v))) as string);
});

it.each<[string, Partial<User>, string]>([
  ["sys:office", { office: ref("x", "Now") }, "Next"],
  ["sys:department", { department: ref("x", "Now") }, "Next"],
  ["sys:legal_entity", { legalEntity: ref("x", "Now") }, "Next"],
  ["sys:job", { jobId: "x", jobName: "Now" }, "Next"],
  ["sys:team", { teams: [ref("x", "Now")] }, "Now, Next"],
  ["sys:role", { roles: [ref("x", "Now")] }, "Now, Next"],
])("%s says what is scheduled over what is held", (id, held, next) => {
  const change = {
    id: "c", kind: "ASSIGNMENT_START" as const, labelKey: "", effectiveAt: "2026-12-01", scheduledBy: null, scheduledAt: null, canCancel: false,
    canReschedule: false, rescheduleDate: null, fieldId: id, operation: "ADD" as const, value: ref("y", "Next"), subject: null,
  };
  render(<SystemFieldValue user={{ ...bare, ...held }} field={partialMock<FieldDTO>({ id, label: "Label" })} scheduledChanges={[change]} />);
  expect(screen.getByTestId("pending-change")).toHaveTextContent(`${next} from 1 Dec 2026`);
});
