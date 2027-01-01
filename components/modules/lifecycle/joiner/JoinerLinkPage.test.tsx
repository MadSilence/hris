import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { JoinerLinkPage } from "./JoinerLinkPage";
import { JoinerDeadLink } from "./JoinerShell";
import type { JoinerLinkSource } from "./joinerSource";
import { ActionStatus } from "@/components/models/ActionStatus";
import { joinerCompleteAction, joinerDocumentAction } from "@/components/modules/lifecycle/actions/joinerActions";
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

  it("names the reason for a file too large to send, and sends nothing", async () => {
    jest.mocked(joinerDocumentAction).mockClear();
    const tasks = [task("d", { title: "Send your diploma", kind: "DOCUMENT" })];
    render(<JoinerLinkPage page={{ ...page, tasks }} mode="joiner" token="tok" source={source} />);
    fireEvent.click(within(tile("Send your diploma")).getByRole("button"));
    const file = new File(["x"], "diploma.pdf");
    Object.defineProperty(file, "size", { value: 27 * 1024 * 1024 });
    fireEvent.change(document.querySelector("[data-test='joiner-file']")!, { target: { files: [file] } });

    expect(await screen.findByRole("alert")).toHaveTextContent("That file is too large. Choose a smaller one.");
    expect(joinerDocumentAction).not.toHaveBeenCalled();
  });

  it("says so when the file could not be sent, and takes another", async () => {
    jest.mocked(joinerDocumentAction).mockRejectedValue(new Error("Body exceeded 26mb limit"));
    const tasks = [task("d", { title: "Send your diploma", kind: "DOCUMENT" })];
    render(<JoinerLinkPage page={{ ...page, tasks }} mode="joiner" token="tok" source={source} />);
    fireEvent.click(within(tile("Send your diploma")).getByRole("button"));
    fireEvent.change(document.querySelector("[data-test='joiner-file']")!, { target: { files: [new File(["x"], "diploma.pdf")] } });

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/Uploading/)).not.toBeInTheDocument();
  });

  const extras: NonNullable<JoinerPage["extras"]> = {
    welcome: { text: "Hi Anna, see you soon!", signedBy: { name: "Peter Clark", role: "LINE_MANAGER", jobTitle: "Head of design" } },
    firstDay: [{ time: "09:30", what: "Come to the office", where: "12 King Street" }],
    people: [
      { name: "Peter Clark", role: "LINE_MANAGER", jobTitle: "Head of design" },
      { name: "Kate Taylor", role: null, jobTitle: "Product designer" },
    ],
  };
  const heads = () => screen.getAllByRole("heading").map((h) => h.textContent);

  it("shows the message with who signs it, the first day and the people after the tasks", () => {
    render(<JoinerLinkPage page={{ ...page, extras }} mode="joiner" token="tok" source={source} />);
    const message = screen.getByRole("region", { name: "Welcome message" });
    expect(message).toHaveTextContent("Hi Anna, see you soon!");
    expect(message).toHaveTextContent("Your manager");
    expect(screen.getByText("9:30")).toBeInTheDocument();
    expect(screen.getByText("Product designer")).toBeInTheDocument();
    expect(screen.queryByText("Head of design")).not.toBeInTheDocument();
    expect(heads()).toEqual(["Welcome, Anna", "Your next step", "Everything before you start", "Your first day", "Who you’ll meet"]);
  });

  it("puts the first day before the thanks once everything is done", () => {
    const tasks = page.tasks!.map((each) => ({ ...each, status: "DONE" as const }));
    render(<JoinerLinkPage page={{ ...page, tasks, extras }} mode="joiner" token="tok" source={source} />);
    expect(heads()).toEqual(["Welcome, Anna", "Your first day", "Who you’ll meet", "You’re all done. Thank you!", "Everything before you start"]);
  });

  it("is signed by the company when nobody signs, and has only what is switched on", () => {
    const only = { welcome: { text: "Hi!", signedBy: null }, firstDay: [], people: [] };
    render(<JoinerLinkPage page={{ ...page, tasks: [], extras: only }} mode="joiner" token="tok" source={source} />);
    expect(screen.getByText("Everyone at Acme")).toBeInTheDocument();
    expect(heads()).toEqual(["Welcome, Anna"]);
    expect(screen.queryByText(/A few things to do/)).not.toBeInTheDocument();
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

it("says so in the task's window when the connection is gone, and takes the next press", async () => {
  jest.mocked(joinerCompleteAction).mockReset().mockRejectedValueOnce(new TypeError("Failed to fetch"));
  render(<JoinerLinkPage page={page} mode="joiner" token="tok" source={source} />);
  fireEvent.click(within(tile("Read the security policy")).getByText("Read the security policy"));
  const window = await screen.findByRole("dialog");
  fireEvent.click(within(window).getByRole("button", { name: /agree/i }));
  expect(await within(window).findByText(/We couldn’t reach the server/)).toBeInTheDocument();

  jest.mocked(joinerCompleteAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: page });
  fireEvent.click(within(window).getByRole("button", { name: /agree/i }));
  await waitFor(() => expect(joinerCompleteAction).toHaveBeenCalledTimes(2));
});
