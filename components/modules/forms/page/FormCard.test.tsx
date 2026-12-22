import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormSummary } from "@/models/forms";
import { FormCard } from "./FormCard";

const form = (name: string): FormSummary => ({
  id: "f1",
  name,
  category: null,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  questionCount: 1,
  timesSent: 0,
  hasAnswers: false,
  archivedAt: null,
  updatedAt: "2026-12-14T10:00:00Z",
});

const noop = () => undefined;
const actions = {
  onOpen: noop,
  onSend: noop,
  onDuplicate: noop,
  onArchive: noop,
  onUnarchive: noop,
  onDelete: noop,
};

describe("FormCard", () => {
  it("leaves somebody else's form to send and copy", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <FormCard form={form("Welcome")} canEdit canChange={false} {...actions} />,
    );
    await user.click(screen.getByRole("button", { name: "Actions for Welcome" }));
    expect(await screen.findByRole("menuitem", { name: "Duplicate" })).toBeInTheDocument();
    for (const name of ["Edit", "Archive", "Delete"]) expect(screen.queryByRole("menuitem", { name })).not.toBeInTheDocument();
    unmount();

    render(<FormCard form={form("Welcome")} canEdit canChange {...actions} />);
    await user.click(screen.getByRole("button", { name: "Actions for Welcome" }));
    expect(await screen.findByRole("menuitem", { name: "Delete" })).toBeInTheDocument();
  });

  it("names a form saved before its title was written", () => {
    render(<FormCard form={form("  ")} canEdit canChange {...actions} />);
    expect(screen.getByRole("link", { name: "Untitled form" })).toBeInTheDocument();
    expect(screen.getByTitle("Untitled form")).toHaveTextContent("Untitled form");
    expect(screen.getByRole("button", { name: "Actions for Untitled form" })).toBeInTheDocument();
  });

  it("shows a form's own name", () => {
    render(<FormCard form={form("Welcome")} canEdit canChange {...actions} />);
    expect(screen.getByTitle("Welcome")).toHaveTextContent("Welcome");
  });

  it("puts the questions and the sendings on one line", () => {
    render(<FormCard form={form("Welcome")} canEdit canChange {...actions} />);
    expect(screen.getByText(/questions? · Not sent yet/)).toBeInTheDocument();
  });

  it("shows Archive and Delete of a copy in use disabled, and says why", async () => {
    const user = userEvent.setup();
    const onArchive = jest.fn();
    const onDelete = jest.fn();
    render(
      <FormCard
        form={{ ...form("Welcome (copy)"), usedBy: "New joiner" }}
        canEdit
        canChange
        {...actions}
        onArchive={onArchive}
        onDelete={onDelete}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Actions for Welcome (copy)" }));
    const archive = await screen.findByRole("menuitem", { name: "Archive" });
    const remove = screen.getByRole("menuitem", { name: "Delete" });
    expect(archive).toHaveAttribute("data-disabled");
    expect(remove).toHaveAttribute("data-disabled");
    expect(archive).toHaveAccessibleDescription(
      "Used by New joiner, so it cannot be archived or deleted",
    );
    await user.click(archive);
    expect(onArchive).not.toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("names the flow that uses its own copy", () => {
    render(
      <FormCard
        form={{ ...form("Welcome (copy)"), usedBy: "New joiner" }}
        canEdit
        canChange
        {...actions}
      />,
    );
    expect(screen.getByText(/· Used by New joiner/)).toBeInTheDocument();
  });
});
