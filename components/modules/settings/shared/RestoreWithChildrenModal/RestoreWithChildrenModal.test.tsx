import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RestoreWithChildrenModal } from "./RestoreWithChildrenModal";
import type { RestoreChild } from "./restoreSelection";

/**
 * Sales (restored) ├ Inbound │ └ EMEA └ Outbound
 */
const tree: RestoreChild[] = [
  { id: "inbound", name: "Inbound", parentId: "sales", depth: 1, archivedAt: "2026-10-01T10:00:00" },
  { id: "emea", name: "EMEA", parentId: "inbound", depth: 2, archivedAt: "2026-10-01T10:00:00" },
  { id: "outbound", name: "Outbound", parentId: "sales", depth: 1, archivedAt: "2026-03-12T09:30:00" },
];

const renderModal = (items: RestoreChild[] = tree, overrides: Partial<React.ComponentProps<typeof RestoreWithChildrenModal>> = {}) => {
  const onConfirmAction = jest.fn();
  const onCancelAction = jest.fn();
  render(
    <RestoreWithChildrenModal
      isOpen
      title="Unarchive department"
      name="Sales"
      childKind="subDepartments"
      items={items}
      onConfirmAction={onConfirmAction}
      onCancelAction={onCancelAction}
      {...overrides}
    />,
  );
  return { onConfirmAction, onCancelAction };
};

const box = (name: string) => screen.getByRole("checkbox", { name: new RegExp(`^${name}`) });
const isChecked = (name: string) => box(name).getAttribute("aria-checked") === "true";

describe("RestoreWithChildrenModal", () => {
  it("starts with nothing ticked, and says when each was archived", () => {
    renderModal();

    expect(["Inbound", "EMEA", "Outbound"].map(isChecked)).toEqual([false, false, false]);
    expect(screen.getAllByText(/^Archived separately on /)).toHaveLength(3);
  });

  it("checking a child checks its archived parent", () => {
    renderModal();

    fireEvent.click(box("EMEA"));
    expect(isChecked("EMEA")).toBe(true);
    expect(isChecked("Inbound")).toBe(true);
  });

  it("unchecking a parent unchecks everything below it", () => {
    renderModal();

    fireEvent.click(box("EMEA"));
    fireEvent.click(box("Inbound"));

    expect(isChecked("Inbound")).toBe(false);
    expect(isChecked("EMEA")).toBe(false);
    expect(isChecked("Outbound")).toBe(false);
  });

  it("submits the chosen ids in list order", () => {
    const { onConfirmAction } = renderModal();

    fireEvent.click(box("Outbound"));
    fireEvent.click(box("EMEA"));
    fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));

    expect(onConfirmAction).toHaveBeenCalledWith(["inbound", "emea", "outbound"]);
  });

  it("submits on Enter and shows a refusal inside the dialog", () => {
    const { onConfirmAction } = renderModal(tree, { errorMessage: "A sub-department can only come back with its parent." });

    fireEvent.click(box("Inbound"));
    fireEvent.keyDown(box("Inbound"), { key: "Enter" });

    expect(onConfirmAction).toHaveBeenCalledWith(["inbound"]);
    expect(screen.getByRole("alert")).toHaveTextContent("A sub-department can only come back with its parent.");
  });

  it("Cancel closes without restoring", () => {
    const { onConfirmAction, onCancelAction } = renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancelAction).toHaveBeenCalled();
    expect(onConfirmAction).not.toHaveBeenCalled();
  });

  describe("with everything above it archived", () => {
    const above = {
      archivedParents: [{ id: "commercial", name: "Commercial" }, { id: "field", name: "Field" }],
      parentOptions: [{ id: "ops", name: "Operations" }],
    };
    const confirm = () => fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));

    it("restores the units above it unless told otherwise, naming them", () => {
      const { onConfirmAction } = renderModal([], above);
      expect(screen.getByRole("radio", { name: "Restore the departments above it too: Commercial › Field" })).toBeChecked();
      confirm();
      expect(onConfirmAction).toHaveBeenCalledWith([], { placement: "RESTORE_PARENTS" });
    });

    it("moves it to the top level or under the chosen unit", async () => {
      const user = userEvent.setup();
      const { onConfirmAction } = renderModal([], above);
      await user.click(screen.getByRole("radio", { name: "Move it to" }));
      confirm();
      expect(onConfirmAction).toHaveBeenLastCalledWith([], { placement: "MOVE", parentId: null });

      await user.click(screen.getByRole("combobox", { name: "New parent department" }));
      await user.click(await screen.findByRole("option", { name: "Operations" }));
      confirm();
      expect(onConfirmAction).toHaveBeenLastCalledWith([], { placement: "MOVE", parentId: "ops" });
    });

    it("asks nothing about placement when the parent is active", () => {
      const { onConfirmAction } = renderModal();
      expect(screen.queryByRole("radio")).not.toBeInTheDocument();
      confirm();
      expect(onConfirmAction).toHaveBeenCalledWith([]);
    });
  });
});
