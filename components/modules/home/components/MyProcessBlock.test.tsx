import { render, screen } from "@testing-library/react";
import { MyProcessBlock } from "./MyProcessBlock";
import { useMyProcess } from "@/components/modules/lifecycle/hooks";
import type { MyProcess } from "@/models/lifecycle";
import { partialMock } from "@/test/types";

jest.mock("@/components/modules/lifecycle/hooks", () => ({ useMyProcess: jest.fn() }));
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: () => ({ data: {} }) }));
jest.mock("@/components/modules/tasks", () => ({ TaskDialog: () => null, useTasksPage: () => ({ data: undefined }) }));
jest.mock("@/components/modules/tasks/hooks/useTaskActions", () => ({ useTaskActions: () => ({}) }));
jest.mock("@/components/providers/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: null }) }));

const given = (state: { data: MyProcess | null } | { isLoading: true }) =>
  jest.mocked(useMyProcess).mockReturnValue(partialMock<ReturnType<typeof useMyProcess>>(
    "data" in state ? { data: state.data, isLoading: false } : { isLoading: true },
  ));

const mine: MyProcess = {
  id: "p1",
  type: "ONBOARDING",
  status: "IN_PROGRESS",
  anchorDate: "2020-01-06",
  manager: { id: "m", name: "Peter Clark", avatarUrl: null },
  mentor: { id: "e", name: "Emma Brown", avatarUrl: null },
  done: 4,
  total: 12,
  next: [
    { id: "t1", kind: "ACKNOWLEDGE", title: "Read the security policy", dueKind: "OFFSET", dueDate: "2020-01-09" },
    { id: "t2", kind: "TODO", title: "Meet the team", dueKind: "OFFSET", dueDate: null },
  ],
};

describe("MyProcessBlock", () => {
  it("draws nothing when no process is about the person (204)", () => {
    given({ data: null });
    const { container } = render(<MyProcessBlock />);

    expect(container).toBeEmptyDOMElement();
  });

  it("holds the block's place while it loads", () => {
    given({ isLoading: true });
    render(<MyProcessBlock />);

    expect(screen.getByRole("status", { name: "Loading your process" })).toBeInTheDocument();
  });

  it("shows the person's own progress, who to ask and what is next for them", () => {
    given({ data: mine });
    render(<MyProcessBlock />);

    expect(screen.getByText("Your onboarding")).toBeInTheDocument();
    expect(screen.getByText("4 of 12 done")).toBeInTheDocument();
    expect(screen.getByText("Peter Clark, your onboarding manager")).toBeInTheDocument();
    expect(screen.getByText("Emma Brown, your mentor")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Read the security policy/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All your tasks" })).toHaveAttribute("href", "/tasks");
    expect(screen.getByText(/^Week \d+$/)).toBeInTheDocument();
  });

  it("names one person once when they are both the onboarding manager and the mentor", () => {
    given({ data: { ...mine, mentor: { id: "m", name: "Peter Clark", avatarUrl: null } } });
    render(<MyProcessBlock />);

    expect(screen.getByText("Peter Clark, your onboarding manager and mentor")).toBeInTheDocument();
    expect(screen.queryByText("Peter Clark, your mentor")).not.toBeInTheDocument();
  });

  it("puts an overdue task first and says it is overdue", () => {
    given({
      data: {
        ...mine,
        next: [
          { id: "t1", kind: "TODO", title: "Meet the team", dueKind: "OFFSET", dueDate: "2999-01-09" },
          { id: "t2", kind: "TODO", title: "Upload an identity document", dueKind: "OFFSET", dueDate: "2020-12-07" },
        ],
      },
    });
    render(<MyProcessBlock />);

    const rows = screen.getAllByRole("button");
    expect(rows[0]).toHaveTextContent("Upload an identity document");
    expect(rows[0]).toHaveTextContent(/^Upload an identity documentOverdue · /);
    expect(rows[1]).toHaveTextContent(/by /);
  });

  it("says the person is all set once their own tasks are done", () => {
    given({ data: { ...mine, done: 12, next: [] } });
    render(<MyProcessBlock />);

    expect(screen.getByText("You’re all set for now")).toBeInTheDocument();
  });
});
