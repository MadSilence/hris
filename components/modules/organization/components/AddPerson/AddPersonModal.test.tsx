import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { AddPersonModal } from "./AddPersonModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { createUserAction } from "@/components/modules/organization/components/AddPerson/actions/createUserAction";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/organization/components/AddPerson/actions/createUserAction");
jest.mock("@/components/hooks/useReferenceOptions/useReferenceOptions", () => ({
  useReferenceOptions: () => ({ options: [{ id: "d1", label: "Sales" }], isLoading: false, hasEndpoint: true }),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("AddPersonModal", () => {
  it("needs a first and a last name and nothing else", async () => {
    (createUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "u9" } });
    const onClose = jest.fn();
    render(<AddPersonModal open onCloseAction={onClose} />);

    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Lovelace" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() =>
      expect(createUserAction).toHaveBeenCalledWith({
        firstName: "Ada",
        lastName: "Lovelace",
        email: null,
        hireDate: null,
        departmentId: null,
      }),
    );
    // A draft is in no list, so the reader is taken to the profile where Invite lives.
    await waitFor(() => expect(push).toHaveBeenCalledWith("/organization/people/u9/personal"));
    expect(onClose).toHaveBeenCalled();
  });

  it("puts a refusal to add outside the creator's part of the company under Department", async () => {
    (createUserAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "U00059",
      errorMessage: "Add them to a department you manage.",
      fieldErrors: { departmentId: "Add them to a department you manage." },
    });
    render(<AddPersonModal open onCloseAction={jest.fn()} />);
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Lovelace" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByText("Add them to a department you manage.")).toBeInTheDocument();
    expect(screen.getByText("Department")).toBeInTheDocument();
  });

  it("does not submit without a name", async () => {
    render(<AddPersonModal open onCloseAction={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("Enter a first name")).toBeInTheDocument();
    expect(createUserAction).not.toHaveBeenCalled();
  });

  it("puts a taken address next to the email field", async () => {
    (createUserAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR,
      errorMessage: "This email address is already used by another employee.",
      fieldErrors: { email: "This email address is already used by another employee." },
    });
    render(<AddPersonModal open onCloseAction={jest.fn()} />);

    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Lovelace" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("This email address is already used by another employee.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("closes on Esc when nothing is typed; with something typed only Cancel closes it", () => {
    const onClose = jest.fn();
    const { rerender } = render(<AddPersonModal open onCloseAction={onClose} />);
    fireEvent.keyDown(screen.getByLabelText("First name"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<AddPersonModal open onCloseAction={onClose} />);
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Ada" } });
    fireEvent.keyDown(screen.getByLabelText("First name"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
