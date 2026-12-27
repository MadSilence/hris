import { fireEvent, render, screen } from "@testing-library/react";

import { AttributeType } from "@/models/attribute";
import type { FieldDTO } from "@/models/user/fields";
import { explain } from "@/lib/feedback/explainToast";
import { partialMock } from "@/test/types";
import BulkEditModal from "./BulkEditModal";

jest.mock("@/lib/feedback/explainToast", () => ({ explain: jest.fn() }));

type Handlers = { onSuccess: (result: unknown) => void };
const mockMutate = jest.fn();
let mockRequest: { isPending: boolean; isError: boolean; error: Error | null };
let mockJob: { data?: { status: string }; isError: boolean };
jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("./hooks/useBulkEdit", () => ({
  useBulkEdit: () => ({ ...mockRequest, mutate: mockMutate, reset: jest.fn() }),
  useBulkEditJob: (id: string | null) => (id ? mockJob : { data: undefined, isError: false }),
}));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("@/components/modules/currencies/hooks", () => ({ useAllowedCurrencies: () => ({ data: [] }) }));
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({ useAudienceFieldOptions: () => ({ options: [], isLoading: false }) }));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [], isLoading: false }) }));

const city = partialMock<FieldDTO>({
  id: "attr:city", key: "attr:city", label: "City", type: AttributeType.TEXT, isSystem: false, level: "EDIT", viewScopes: ["COMPANY"],
});
const onClose = jest.fn();
const modal = () => (
  <BulkEditModal isOpen onClose={onClose} target={{ kind: "ids", userIds: ["u1", "u2"] }} count={2} fields={[city]} onApplied={jest.fn()} />
);
const apply = (answers: unknown[]) => {
  mockMutate.mockImplementation((_body: unknown, { onSuccess }: Handlers) => {
    if (answers.length > 0) onSuccess(answers.shift());
  });
  const view = render(modal());
  fireEvent.change(screen.getByRole("combobox", { name: "Field" }), { target: { value: "attr:city" } });
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Berlin" } });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  return view;
};
const outOfScope = {
  mode: "out_of_scope", allowedCount: 1, blocked: [{ userId: "u2", firstName: "Ada", lastName: "Byron", email: "ada@example.com" }],
};

beforeEach(() => {
  jest.clearAllMocks();
  mockRequest = { isPending: false, isError: false, error: null };
  mockJob = { data: { status: "RUNNING" }, isError: false };
});

describe("BulkEditModal", () => {
  it("gives a Yes / No only once one of the two is picked", () => {
    const car = partialMock<FieldDTO>({ ...city, id: "attr:car", key: "attr:car", label: "Has a car", type: AttributeType.CHECKBOX });
    render(<BulkEditModal isOpen onClose={onClose} target={{ kind: "ids", userIds: ["u1"] }} count={1} fields={[car]} onApplied={jest.fn()} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Field" }), { target: { value: "attr:car" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("This field is required")).toBeInTheDocument();
    expect(mockMutate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(mockMutate).toHaveBeenCalledWith(expect.objectContaining({ value: false }), expect.anything());
  });

  it("says a refusal met after agreeing to leave people out", () => {
    const { rerender } = apply([outOfScope]);
    expect(screen.getByText("Ada Byron")).toBeInTheDocument();

    mockRequest = { isPending: false, isError: true, error: new Error("The value is taken") };
    rerender(modal());

    expect(screen.getByText("The value is taken")).toBeInTheDocument();
  });

  it("follows the job once the people left out are agreed", () => {
    apply([outOfScope, { mode: "async", jobId: "j1" }]);
    fireEvent.click(screen.getByRole("button", { name: /Apply to/ }));

    expect(screen.queryByText("Ada Byron")).not.toBeInTheDocument();
    expect(screen.getByText(/Applying/)).toBeInTheDocument();
  });

  it("says who a status passes by, and what inactive takes with it", () => {
    mockMutate.mockImplementation((_body: unknown, { onSuccess }: Handlers) => onSuccess({ mode: "sync", updated: 1, skipped: 1, failed: 0 }));
    render(modal());
    fireEvent.change(screen.getByRole("combobox", { name: "Field" }), { target: { value: "sys:status" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Value" }), { target: { value: "ARCHIVED" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText(/lose their roles/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(explain).toHaveBeenCalledWith(expect.stringContaining("1 person was left"));
  });

  it("lets go of the reader when the job's progress cannot be read", () => {
    mockJob = { data: undefined, isError: true };
    apply([{ mode: "async", jobId: "j1" }]);

    expect(screen.getByText(/cannot be read right now/)).toBeInTheDocument();
    const close = screen.getAllByRole("button", { name: "Close" })[0];
    expect(close).toBeEnabled();
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
  });
});
