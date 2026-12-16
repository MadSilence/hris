import { render, screen } from "@testing-library/react";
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
const actions = { onOpen: noop, onSend: noop, onDuplicate: noop, onArchive: noop, onUnarchive: noop, onDelete: noop };

describe("FormCard", () => {
  it("names a form saved before its title was written", () => {
    render(<FormCard form={form("  ")} canEdit {...actions} />);
    expect(screen.getByRole("link", { name: "Untitled form" })).toBeInTheDocument();
    expect(screen.getByTitle("Untitled form")).toHaveTextContent("Untitled form");
    expect(screen.getByRole("button", { name: "Actions for Untitled form" })).toBeInTheDocument();
  });

  it("shows a form's own name", () => {
    render(<FormCard form={form("Welcome")} canEdit {...actions} />);
    expect(screen.getByTitle("Welcome")).toHaveTextContent("Welcome");
  });
});
