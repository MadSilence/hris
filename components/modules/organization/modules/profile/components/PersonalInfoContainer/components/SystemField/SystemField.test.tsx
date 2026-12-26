import { render, screen } from "@testing-library/react";

import type { User } from "@/models/user/User";
import type { FieldDTO } from "@/models/user/fields";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import { formatDisplayDate } from "@/lib/date";
import { partialMock } from "@/test/types";
import { SystemFieldEditor, SystemFieldText, SystemFieldValue } from "./SystemField";
import { systemDraftOf } from "./systemDraft";

jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  useReferenceOptions: () => ({ options: [{ id: "analyst", label: "Analyst" }], isLoading: false }),
}));

const user = partialMock<User>({
  id: "u1",
  firstName: "Ada",
  lastName: "Lovelace",
  office: { id: "london", name: "London" },
  department: { id: "eng", name: "Engineering" },
  custom: {},
});

const fields = [
  partialMock<FieldDTO>({ id: "sys:office", label: "Office" }),
  partialMock<FieldDTO>({ id: "sys:department", label: "Department" }),
];

const officeMove: ScheduledChange = {
  id: "c1",
  kind: "ASSIGNMENT_START",
  labelKey: "ASSIGNMENT_START.OFFICE",
  effectiveAt: "2026-12-01",
  scheduledBy: null,
  scheduledAt: null,
  canCancel: true,
  canReschedule: false,
  rescheduleDate: null,
  fieldId: "sys:office",
  operation: "SET",
  value: { id: "paris", name: "Paris" },
  subject: null,
};

const renderGroup = (scheduledChanges?: ScheduledChange[]) =>
  render(
    <>
      {fields.map((field) => (
        <SystemFieldValue key={field.id} user={user} field={field} scheduledChanges={scheduledChanges} />
      ))}
    </>,
  );

describe("SystemField — a field that is going to change", () => {
  it("reads current → new from <date>, the second half muted", () => {
    renderGroup([officeMove]);

    expect(screen.getByText("London")).toBeInTheDocument();
    const pending = screen.getByTestId("pending-change");
    expect(pending).toHaveTextContent(`Paris from ${formatDisplayDate("2026-12-01", { style: "medium" })}`);
    expect(pending).toHaveClass("text-tertiary");
  });

  it("leaves a field nothing is scheduled on as it is", () => {
    renderGroup([officeMove]);

    expect(screen.getAllByTestId("pending-change")).toHaveLength(1);
    expect(screen.getByText("Engineering")).toBeInTheDocument();
  });

  it("shows no pending value to a reader who was given none", () => {
    renderGroup([]);

    expect(screen.queryByTestId("pending-change")).not.toBeInTheDocument();
  });
});

describe("SystemField — editing a position that was archived", () => {
  it("keeps the position the person holds selected, though it is no longer offered", () => {
    const holder = partialMock<User>({
      ...user,
      jobId: "generalist",
      jobName: "HR Generalist",
      fieldAccess: { "sys:job": "EDIT" },
    });
    render(
      <SystemFieldEditor
        user={holder}
        field={partialMock<FieldDTO>({ id: "sys:job", label: "Job title" })}
        draft={systemDraftOf(holder)}
        onDraftChange={jest.fn()}
      />,
    );

    const picker = screen.getByRole("combobox");
    expect(picker).toHaveValue("generalist");
    expect(screen.getByRole("option", { name: "HR Generalist" })).toBeInTheDocument();
  });
});

it("marks a role that is archived, since it is still theirs and gives nothing", () => {
  const roles = [{ id: "a", name: "Payroll", archived: false }, { id: "b", name: "Auditor", archived: true }];
  render(<SystemFieldText user={{ ...user, roles }} field={partialMock<FieldDTO>({ id: "sys:role", label: "Roles" })} />);
  expect(screen.getByText("Payroll")).toBeInTheDocument();
  expect(screen.getAllByText("Archived")).toHaveLength(1);
  expect(screen.getByText("Archived").parentElement).toHaveTextContent("Auditor");
});

it.each<[NonNullable<User["capabilities"]>[string], number]>([[["VIEW", "MANAGE"], 1], [["VIEW", "EDIT"], 0]])("with %j on the person offers to manage their roles %i times", (rights, times) => {
  render(<SystemFieldValue user={{ ...user, roles: [], capabilities: { "PEOPLE.PROFILE": rights } }} field={partialMock<FieldDTO>({ id: "sys:role", label: "Roles" })} />);
  expect(screen.queryAllByRole("button", { name: "Manage" })).toHaveLength(times);
});
