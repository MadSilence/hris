import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ViewsRow } from "./ViewsRow";

const view = { id: "v1", name: "Walk by office", payload: { filters: [] } };

describe("ViewsRow", () => {
  it("keeps the rename popover open after Rename in the view's menu, and saves the new name", async () => {
    // Regression: the menu handed focus back to ⋯ as it closed, outside the popover, and the popover closed at once.
    const user = userEvent.setup();
    const onRename = jest.fn();
    render(
      <ViewsRow
        builtIns={[{ id: "everyone", name: "Everyone" }]}
        views={[view]}
        activeId="everyone"
        onPick={jest.fn()}
        onSave={jest.fn()}
        onRename={onRename}
        onDelete={jest.fn()}
        onReorder={jest.fn()}
      />,
    );

    await user.click(screen.getAllByRole("button", { name: "Actions for Walk by office" })[0]);
    await user.click(await screen.findByRole("menuitem", { name: "Rename" }));

    const field = await screen.findByRole("textbox", { name: "Name" });
    await waitFor(() => expect(field).toHaveFocus());
    expect(field).toHaveValue("Walk by office");

    await user.clear(field);
    await user.type(field, "Walk renamed{Enter}");
    expect(onRename).toHaveBeenCalledWith(view, "Walk renamed");
  });

  it("shows the open view in the row when it would sit in the list", () => {
    // Regression: a reload on a view kept in "N more" left nothing on screen saying which view was open.
    const offset = jest.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    const client = jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(500);
    const views = ["A", "B", "C", "D", "E"].map((n) => ({ id: n, name: `Walk ${n}`, payload: { filters: [] } }));
    render(
      <ViewsRow
        builtIns={[{ id: "everyone", name: "Everyone" }]}
        views={views}
        activeId="E"
        onPick={jest.fn()}
        onSave={jest.fn()}
        onRename={jest.fn()}
        onDelete={jest.fn()}
        onReorder={jest.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /^Walk E/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /more/ })).toBeInTheDocument();
    offset.mockRestore();
    client.mockRestore();
  });

  it("offers no Save as a view without a way to save one", () => {
    render(
      <ViewsRow
        builtIns={[{ id: "everyone", name: "Everyone" }]}
        views={[]}
        activeId="everyone"
        onPick={jest.fn()}
        onRename={jest.fn()}
        onDelete={jest.fn()}
        onReorder={jest.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Save as a view" })).not.toBeInTheDocument();
  });
});
