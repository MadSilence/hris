import { render, screen, within } from "@testing-library/react";
import { PreboardingPageContainer } from "./PreboardingPageContainer";
import type { PreboardingPage } from "@/models/lifecycle";

jest.mock("@/components/modules/lifecycle/actions/preboardingActions");

type PageTask = PreboardingPage["tasks"][number];

const task = (id: string, over: Partial<PageTask> = {}): PageTask => ({
  id,
  kind: "TODO",
  title: `Task ${id}`,
  description: null,
  status: "OPEN",
  dueKind: "OFFSET",
  offsetDays: 0,
  dueDate: null,
  fields: null,
  categoryName: null,
  materials: [],
  form: null,
  commentCount: 0,
  ...over,
});

const page: PreboardingPage = {
  firstName: "Alan",
  companyName: "Acme",
  startDate: "2026-11-02",
  tasks: [task("a", { title: "Sign the contract", status: "DONE" }), task("b", { title: "Say hello" })],
};

describe("PreboardingPageContainer", () => {
  it("marks a done task as done and leaves an open one to do", () => {
    render(<PreboardingPageContainer token="tok" initialPage={page} />);
    const [done, open] = screen.getAllByRole("listitem");

    expect(within(done).getByText("Done")).toBeInTheDocument();
    expect(within(done).queryByRole("button", { name: "Mark done" })).not.toBeInTheDocument();

    expect(within(open).queryByText("Done")).not.toBeInTheDocument();
    expect(within(open).getByRole("button", { name: "Mark done" })).toBeInTheDocument();
  });

  it("says each dated task's own day, not the start day for all", () => {
    render(<PreboardingPageContainer token="tok" initialPage={{ ...page, tasks: [
      task("a", { offsetDays: -3, dueDate: "2026-10-30" }),
      task("b", { offsetDays: 0, dueDate: "2026-11-02" }),
      task("c", { offsetDays: 5, dueDate: "2026-11-07" }),
    ] }} />);
    const [before, on, after] = screen.getAllByRole("listitem");

    expect(within(before).getByText(/3 days before start/)).toBeInTheDocument();
    expect(within(on).getByText(/On the start day/)).toBeInTheDocument();
    expect(within(after).getByText(/5 days after start/)).toBeInTheDocument();
  });

  // A moved task carries its own date, and a date this year carries no year.
  it("gives a moved task its own date, without this year's year", () => {
    const year = new Date().getFullYear();
    render(<PreboardingPageContainer token="tok" initialPage={{ ...page, tasks: [
      task("m", { dueKind: "OFFSET", offsetDays: null, dueDate: `${year}-11-27` }),
    ] }} />);

    expect(screen.getByText("To-do · by 27 Nov")).toBeInTheDocument();
    expect(screen.queryByText(/On the start day/)).not.toBeInTheDocument();
  });

  it("opens a form on its own page, on the page's token", () => {
    render(<PreboardingPageContainer token="t/k" initialPage={{ ...page, tasks: [
      task("q", { kind: "QUESTIONNAIRE", form: {
        recipientId: "r1", name: "Joiner", description: null,
        look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
        questions: [], dueOn: null, closedAt: null, answeredAt: null, answers: {}, maxFileMb: 25,
      } }),
    ] }} />);

    expect(screen.getByRole("link", { name: "Fill in" })).toHaveAttribute("href", "/preboarding/form/q?token=t%2Fk");
    expect(screen.queryByRole("button", { name: "Submit" })).not.toBeInTheDocument();
  });
});
