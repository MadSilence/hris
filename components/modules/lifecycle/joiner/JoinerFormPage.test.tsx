import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { JoinerFormPage } from "./JoinerFormPage";
import type { JoinerForm, JoinerPage, JoinerTask } from "@/models/lifecycle";
import { ActionStatus } from "@/components/models/ActionStatus";
import { partialMock } from "@/test/types";
import { joinerAnswerAction, joinerFormFileAction } from "@/components/modules/lifecycle/actions/joinerActions";

jest.mock("@/components/modules/lifecycle/actions/joinerActions");

const page: JoinerPage = { state: "OPEN", firstName: "Alan", companyName: "Acme", startDate: "2026-11-02", tasks: [], loginUrl: null, preview: false };

const joiner: JoinerForm = {
  personName: "Alan Turing",
  companyName: "Acme",
  form: {
    recipientId: "r1", name: "Joiner", description: null,
    look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
    questions: [{ id: "cv", type: "FILE", label: "Your CV", required: true }],
    dueOn: null, closedAt: null, answeredAt: null, answers: {}, maxFileMb: 25,
  },
};

describe("JoinerFormPage", () => {
  it("shows whose page it is and leads back to the tasks on the same token", () => {
    render(<JoinerFormPage token="t/k" taskId="q" joiner={joiner} brand={{ companyName: "Acme" }} />);

    expect(screen.getAllByText("Alan Turing").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Back to your tasks" })).toHaveAttribute("href", "/joining?token=t%2Fk");
  });

  it("says a closed form is closed instead of drawing its questions", () => {
    render(<JoinerFormPage token="tok" taskId="q" joiner={{ ...joiner, form: { ...joiner.form, closedAt: "2026-12-01T10:00:00Z" } }} brand={{ companyName: "Acme" }} />);

    expect(screen.getByText("This form is closed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Submit" })).not.toBeInTheDocument();
  });

  describe("after the answers are in", () => {
    const short = { ...joiner, form: { ...joiner.form, questions: [{ id: "n", type: "SHORT_TEXT" as const, label: "Nickname", required: false }] } };
    const task = (status: "OPEN" | "DONE") => partialMock<JoinerTask>({ id: status, status });
    const submitWith = async (tasks: JoinerTask[]) => {
      jest.mocked(joinerAnswerAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...page, tasks } });
      render(<JoinerFormPage token="tok" taskId="q" joiner={short} brand={{ companyName: "Acme" }} />);
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      await screen.findByText("Thanks, your answers are in");
    };

    it("keeps the way back while another task is open", async () => {
      await submitWith([task("DONE"), task("OPEN")]);

      expect(screen.getByRole("link", { name: "Back to your tasks" })).toBeInTheDocument();
    });

    // The link stays valid after the last task, so the way back stays too.
    it("thanks the joiner and keeps the way back once the last task is done", async () => {
      await submitWith([task("DONE"), task("DONE")]);

      expect(screen.getByRole("link", { name: "Back to your tasks" })).toBeInTheDocument();
      expect(screen.getByText("You’re all done. Thank you!")).toBeInTheDocument();
    });
  });

  it("takes a file answer on the page's token and sends it with the answers", async () => {
    jest.mocked(joinerFormFileAction).mockResolvedValue({
      status: ActionStatus.SUCCESS, data: { fileId: "f1", name: "cv.pdf", size: 3 },
    });
    jest.mocked(joinerAnswerAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...page, tasks: [] } });
    const { container } = render(<JoinerFormPage token="tok" taskId="q" joiner={joiner} brand={{ companyName: "Acme" }} />);

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText("Answer this question to submit the form")).toBeInTheDocument();

    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["pdf"], "cv.pdf", { type: "application/pdf" })] } });
    await waitFor(() => expect(screen.queryByRole("progressbar", { name: "Uploading cv.pdf" })).not.toBeInTheDocument());
    expect(screen.getByText("cv.pdf")).toBeInTheDocument();
    const sent = jest.mocked(joinerFormFileAction).mock.calls[0][0];
    expect(sent.get("token")).toBe("tok");
    expect(sent.get("taskId")).toBe("q");

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(joinerAnswerAction).toHaveBeenCalledWith({
      token: "tok", taskId: "q", answers: { cv: { fileId: "f1", name: "cv.pdf", size: 3 } },
    }));
  });
});
