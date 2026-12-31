import type { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { DeleteRoleModal } from "./DeleteRoleModal";

type Props = ComponentProps<typeof DeleteRoleModal>;
const onConfirm = jest.fn();
const onClose = jest.fn();
const open = (props: Partial<Props> = {}) =>
  render(<DeleteRoleModal isOpen roleName="Recruiter" onConfirmAction={onConfirm} onRequestCloseAction={onClose} {...props} />);
const held = (peopleCount: number, more: Partial<NonNullable<Props["impact"]>> = {}) => ({
  roleName: "Recruiter", peopleCount, peopleLosingLastRole: 1, assignmentRuleCount: 0, providerGroupCount: 0, holders: ["Ann Lee"], ...more,
});
const question = () => screen.getByRole("alertdialog", { name: "Delete Recruiter?" });

describe("DeleteRoleModal", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([
    [6, "6 people lose this role and what it lets them do. This can’t be undone."],
    [1, "1 person loses this role and what it lets them do. This can’t be undone."],
    [0, "It’s deleted and can’t be undone"],
  ])("says what a delete does to %i people, and nothing else", (count, text) => {
    open({ impact: held(count) });
    expect(question()).toHaveTextContent(`Delete Recruiter?${text}CancelDelete role`);
  });

  it("does not pass for a role nobody has when the count could not be read", () => {
    open({ impact: undefined });
    expect(question()).toHaveTextContent("People who have this role lose it and what it lets them do. This can’t be undone.");
    expect(screen.getByRole("button", { name: "Delete role" })).toBeEnabled();
  });

  it("can be left while it is still counting", () => {
    open({ isImpactLoading: true });
    expect(question()).toHaveTextContent("Checking what depends on this role…");
    expect(screen.getByRole("button", { name: "Delete role" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("says what stops giving the role with it", () => {
    open({ impact: held(2, { assignmentRuleCount: 1, providerGroupCount: 1 }) });
    expect(question()).toHaveTextContent("1 assignment rule will be removed.");
    expect(question()).toHaveTextContent("1 group from your identity provider gives this role and will stop giving it.");
  });

  it("deletes on the red button, once", () => {
    const { rerender } = open({ impact: held(0) });
    fireEvent.click(screen.getByRole("button", { name: "Delete role" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    rerender(<DeleteRoleModal isOpen isLoading roleName="Recruiter" onConfirmAction={onConfirm} onRequestCloseAction={onClose} errorMessage="Nope." />);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(question()).toHaveTextContent("Nope.");
  });
});
