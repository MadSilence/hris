import { render, screen } from "@testing-library/react";
import { CreateDepartmentModal } from "./CreateDepartmentModal";

jest.mock("@/components/modules/settings/modules/departments/hooks/useCreateDepartment/useCreateDepartment", () => ({
  useCreateDepartment: () => ({ mutateAsync: jest.fn(), isPending: false, error: null, reset: jest.fn() }),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: () => <input aria-label="lead picker" />,
}));

// Every field that may be left empty says "Optional"; the one that may not says nothing.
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
