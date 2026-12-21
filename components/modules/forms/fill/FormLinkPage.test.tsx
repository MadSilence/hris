import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { FillForm } from "@/models/forms";
import { submitFormLinkAction } from "../actions";
import { FormLinkPage } from "./FormLinkPage";

jest.mock("../actions");

const form: FillForm = {
  recipientId: "r1", name: "Before you start", description: null,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  questions: [{ id: "n", type: "SHORT_TEXT", label: "Nickname", required: false }],
  dueOn: null, closedAt: null, answeredAt: null, answers: {}, maxFileMb: 25,
};
const open = (over: Partial<FillForm> = {}) =>
  render(<FormLinkPage token="tok" personName="Ann Lee" form={{ ...form, ...over }} brand={{ companyName: "Acme" }} />);

describe("FormLinkPage", () => {
  it("sends the answers on the link's token, with no way into the app", async () => {
    jest.mocked(submitFormLinkAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
    open();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Annie" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(submitFormLinkAction).toHaveBeenCalledWith({ token: "tok", answers: { n: "Annie" } }));
    expect(await screen.findByText("Thanks, your answers are in")).toBeInTheDocument();
  });

  it("says why the answers were refused and keeps them", async () => {
    jest.mocked(submitFormLinkAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "This form stopped taking answers." });
    open();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Annie" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("This form stopped taking answers.")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("Annie");
  });

  it("opened again after answering, says the answers are in", () => {
    open({ answeredAt: "2026-12-20T10:00:00Z" });
    expect(screen.getByText("Thanks, your answers are in")).toBeInTheDocument();
  });
});
