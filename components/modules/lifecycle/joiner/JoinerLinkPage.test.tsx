import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { JoinerLinkPage } from "./JoinerLinkPage";
import { JoinerDeadLink } from "./JoinerShell";
import type { JoinerLinkSource } from "./joinerSource";
import { ActionStatus } from "@/components/models/ActionStatus";
import { joinerCompleteAction } from "@/components/modules/lifecycle/actions/joinerActions";
import type { JoinerPage, JoinerTask } from "@/models/lifecycle";

jest.mock("@/components/modules/lifecycle/actions/joinerActions");
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: jest.fn() }) }));

const task = (id: string, over: Partial<JoinerTask> = {}): JoinerTask => ({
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
  ...over,
});

const page: JoinerPage = {
  state: "OPEN",
  firstName: "Anna",
  companyName: "Acme",
  startDate: "2099-12-07",
  tasks: [
    task("a", { title: "Sign your employment contract", kind: "SIGN", status: "DONE" }),
    task("b", { title: "Choose your laptop", description: "Reply to the email from IT." }),
    task("c", { title: "Read the security policy", kind: "ACKNOWLEDGE" }),
  ],
  loginUrl: null,
  preview: false,
};

const source: JoinerLinkSource = {
  handbookPage: jest.fn(),
  handbookImage: jest.fn(),
  file: jest.fn(),
};

const tile = (name: string) => screen.getAllByTestId("joiner-task").find((li) => within(li).queryByText(name)) as HTMLElement;

describe("JoinerLinkPage", () => {
  beforeEach(() => jest.mocked(joinerCompleteAction).mockReset());

  it("welcomes the joiner and puts the first open task forward", () => {
    render(<JoinerLinkPage page={page} mode="joiner" token="tok" source={source} />);

    expect(screen.getByRole("heading", { name: "Welcome, Anna" })).toBeInTheDocument();
    expect(screen.getByText("A few things to do before you start at Acme")).toBeInTheDocument();
    expect(screen.getByText("1 of 3 done")).toBeInTheDocument();
    expect(screen.getByText("Your next step")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark done" })).toBeInTheDocument();
    expect(within(tile("Sign your employment contract")).getByText("Done")).toBeInTheDocument();
    expect(within(tile("Choose your laptop")).getByText("Next")).toBeInTheDocument();
    expect(screen.getByText("This link stays valid, so you can come back.")).toBeInTheDocument();
    expect(screen.queryByText(/Ask a question/)).not.toBeInTheDocument();
  });

  it("does a to-do from its window on the link's token, and takes the page the action answers with", async () => {
    const after: JoinerPage = { ...page, tasks: page.tasks!.map((t) => (t.id === "b" ? { ...t, status: "DONE" } : t)) };
    jest.mocked(joinerCompleteAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: after });
    render(<JoinerLinkPage page={page} mode="joiner" token="tok" source={source} />);

    fireEvent.click(within(tile("Choose your laptop")).getByRole("button"));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark done" }));

    await waitFor(() => expect(joinerCompleteAction).toHaveBeenCalledWith({ token: "tok", taskId: "b" }));
    await screen.findByText("2 of 3 done");
  });

  it("thanks the joiner once every task is done", () => {
    render(<JoinerLinkPage page={{ ...page, tasks: page.tasks!.map((t) => ({ ...t, status: "DONE" as const })) }} mode="joiner" token="tok" source={source} />);

    expect(screen.getByText("You’re all done. Thank you!")).toBeInTheDocument();
    expect(screen.getByText("Everything is ready. We can’t wait to see you at Acme.")).toBeInTheDocument();
    expect(screen.queryByText("Your next step")).not.toBeInTheDocument();
  });

  it("shows only where to log in once the joiner has an account", () => {
    const moved: JoinerPage = {
      state: "MOVED", firstName: "Anna", companyName: "Acme", startDate: null, tasks: null,
      loginUrl: "https://acme.noddo.test/login", preview: false,
    };
    render(<JoinerLinkPage page={moved} mode="joiner" token="tok" source={source} />);

    expect(screen.getByText("Your tasks are in noddo now")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in to noddo" })).toHaveAttribute("href", "https://acme.noddo.test/login");
    expect(screen.queryByTestId("joiner-task")).not.toBeInTheDocument();
  });

  it("lets HR look into every window in the preview, and nothing in it acts", async () => {
    render(<JoinerLinkPage page={{ ...page, preview: true }} mode="preview" source={source} />);

    fireEvent.click(within(tile("Choose your laptop")).getByRole("button"));
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Reply to the email from IT.")).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: "Mark done" })).not.toBeInTheDocument();
    expect(joinerCompleteAction).not.toHaveBeenCalled();
  });

  it("says a dead link is dead and whom to ask, with nothing to retry", () => {
    render(<JoinerDeadLink companyName="Acme" />);

    expect(screen.getByText("This link no longer works")).toBeInTheDocument();
    expect(screen.getByText("Ask Acme for a new link.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
