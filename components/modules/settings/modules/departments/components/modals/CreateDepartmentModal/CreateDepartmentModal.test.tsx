import { render, screen } from "@testing-library/react";
import { CreateDepartmentModal } from "./CreateDepartmentModal";

jest.mock("@/components/modules/settings/modules/departments/hooks/useCreateDepartment/useCreateDepartment", () => ({
  useCreateDepartment: () => ({ mutateAsync: jest.fn(), isPending: false, error: null, reset: jest.fn() }),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: () => <input aria-label="lead picker" />,
}));

// Walk 2026-12-02 (F5): the lead may be left empty, but its label said nothing while Code and Description said
// "Optional". Every field that may be left empty says so; the one that may not says nothing.
describe("CreateDepartmentModal", () => {
  it("marks every optional field, and only those", () => {
    render(<CreateDepartmentModal open onClose={() => {}} parentOptions={[]} />);
    const labelOf = (text: string) => screen.getByText(text, { selector: "label" });
    expect(labelOf("Code")).toHaveTextContent(/Optional$/);
    expect(labelOf("Description")).toHaveTextContent(/Optional$/);
    expect(labelOf("Department lead")).toHaveTextContent(/Optional$/);
    expect(labelOf("Name")).not.toHaveTextContent(/Optional/);
  });
});
