import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SendingRow } from "@/models/forms";
import { SentRow } from "./SentRow";
import { needsNewDate } from "./sentRows";

const row = (over: Partial<SendingRow>): SendingRow => ({
  id: "s",
  formId: "f",
  name: "Personal details update",
  repeated: false,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  to: "EVERYONE",
  person: null,
  label: null,
  recipients: 1,
  answered: 0,
  dueOn: null,
  sentAt: "2026-12-10T09:00:00Z",
  closedAt: null,
  anonymous: false,
  remindable: 1,
  fromProcess: false,
  ...over,
});

const onMoveDue = jest.fn();
const onReopen = jest.fn();
const renderRow = (r: SendingRow, canEdit = true) =>
  render(
    <ul>
      <SentRow
        row={r}
        name={r.name}
        status={{ kind: "OPEN" }}
        formatDate={(iso) => iso}
        canEdit={canEdit}
        onOpen={() => undefined}
        onRemind={() => undefined}
        onMoveDue={onMoveDue}
        onReopen={onReopen}
        onClose={() => undefined}
      />
    </ul>,
  );

describe("SentRow", () => {
  const openMenu = () => userEvent.click(screen.getByRole("button", { name: /Actions for/ }));

  it("moves the date of an open form and reopens a closed one, never both", async () => {
    const { unmount } = renderRow(row({ dueOn: "2026-12-20" }));
    await openMenu();
    expect(screen.queryByRole("menuitem", { name: "Reopen" })).toBeNull();
    await userEvent.click(screen.getByRole("menuitem", { name: "Change due date" }));
    expect(onMoveDue).toHaveBeenCalled();
    unmount();
    renderRow(row({ closedAt: "2026-12-12T09:00:00Z" }));
    await openMenu();
    expect(screen.queryByRole("menuitem", { name: /due date/ })).toBeNull();
    await userEvent.click(screen.getByRole("menuitem", { name: "Reopen" }));
    expect(onReopen).toHaveBeenCalled();
  });

  it("offers neither to somebody who may not change it", async () => {
    renderRow(row({ closedAt: "2026-12-12T09:00:00Z" }), false);
    await openMenu();
    expect(screen.queryByRole("menuitem", { name: "Reopen" })).toBeNull();
  });

  it("asks for a new date only when the old one has passed", () => {
    expect(needsNewDate(row({ dueOn: "2026-12-11" }), "2026-12-12")).toBe(true);
    expect(needsNewDate(row({ dueOn: "2026-12-12" }), "2026-12-12")).toBe(false);
    expect(needsNewDate(row({ dueOn: null }), "2026-12-12")).toBe(false);
  });

  it("says a sending came from a process", () => {
    renderRow(row({ fromProcess: true }));
    expect(screen.getByText(/From a process/)).toBeInTheDocument();
  });

  it("says nothing of the kind for one somebody sent", () => {
    renderRow(row({}));
    expect(screen.queryByText(/From a process/)).toBeNull();
  });

  it("counts people picked by hand when the sending holds no words for them", () => {
    renderRow(row({ to: "GROUP", label: null, recipients: 3 }));
    expect(screen.getByText("3 people")).toBeInTheDocument();
  });

  it("keeps the filters' words when there are some", () => {
    renderRow(row({ to: "GROUP", label: "Berlin, Engineering", recipients: 3 }));
    expect(screen.getByText("Berlin, Engineering")).toBeInTheDocument();
  });

  it("says it went to all the company", () => {
    renderRow(row({ to: "EVERYONE" }));
    expect(screen.getByText("All company")).toBeInTheDocument();
  });

  it("names nobody but still says it went to someone when the one person is gone", () => {
    renderRow(row({ to: "PERSON", person: null }));
    expect(screen.getByText("A former colleague")).toBeInTheDocument();
  });
});
