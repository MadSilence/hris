import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FormQuestion } from "@/models/forms";
import { FormFill, type FillContent } from "./FormFill";

jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: () => null }));

const questions: FormQuestion[] = [
  { id: "name", type: "SHORT_TEXT", label: "What name do you go by?", required: true },
  { id: "monitors", type: "NUMBER", label: "How many monitors?", required: false },
  { id: "parking", type: "YES_NO", label: "Do you need a parking spot?", required: false },
  { id: "plate", type: "SHORT_TEXT", label: "Plate number?", required: true, condition: { questionId: "parking", answer: "YES" } },
  { id: "mood", type: "SCALE", label: "How excited are you?", required: false, scale: { style: "NUMBERS", low: "A little", high: "Very" } },
  { id: "photo", type: "FILE", label: "A photo", required: false },
];

const form = (over: Partial<FillContent> = {}): FillContent => ({
  name: "Welcome survey",
  description: "A few questions",
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  questions,
  answers: {},
  closedAt: null,
  answeredAt: null,
  maxFileMb: 10,
  ...over,
});

const field = (label: RegExp) => screen.getByLabelText(label, { selector: "input, textarea" });

describe("FormFill", () => {
  it("names a missing required answer at its question and beside Submit, and sends nothing", () => {
    const submit = jest.fn();
    render(<FormFill form={form()} mode="answer" onSubmit={submit} />);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText("Answer this question to submit the form")).toBeInTheDocument();
    expect(screen.getByText("1 question still needs an answer")).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
  });

  it("shows a question with a condition only once the earlier answer opens it", () => {
    render(<FormFill form={form()} mode="answer" onSubmit={jest.fn()} />);
    expect(screen.queryByText("Plate number?")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Yes" }));
    expect(screen.getByText("Plate number?")).toBeInTheDocument();
  });

  it("sends the shown answers in their wire shape and thanks the person", async () => {
    const submit = jest.fn().mockResolvedValue(null);
    render(<FormFill form={form()} mode="answer" onSubmit={submit} />);
    fireEvent.change(field(/What name do you go by/), { target: { value: "Ann" } });
    fireEvent.change(field(/How many monitors/), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    fireEvent.click(screen.getByRole("radio", { name: "4" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(submit).toHaveBeenCalledWith({ name: "Ann", monitors: "2", parking: false, mood: 4 }));
    expect(await screen.findByText("Thanks, your answers are in")).toBeInTheDocument();
  });

  it("marks what the profile answered until the person changes it", () => {
    render(<FormFill form={form({ answers: { name: "Ann", monitors: 2 }, fromProfile: ["name", "monitors"] })} mode="answer" onSubmit={jest.fn()} />);
    expect(screen.getByText("2 of 5 are filled in from your profile. Check them and add the rest")).toBeInTheDocument();
    expect(screen.getAllByText("From your profile")).toHaveLength(2);
    fireEvent.change(field(/What name do you go by/), { target: { value: "Annie" } });
    expect(screen.getAllByText("From your profile")).toHaveLength(1);
    expect(screen.getByText("1 of 5 is filled in from your profile. Check it and add the rest")).toBeInTheDocument();
  });

  it("says why the server refused, beside Submit, and keeps what was typed", async () => {
    render(<FormFill form={form()} mode="answer" onSubmit={jest.fn().mockResolvedValue("This form stopped taking answers.")} />);
    fireEvent.change(field(/What name do you go by/), { target: { value: "Ann" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("This form stopped taking answers.")).toBeInTheDocument();
    expect(field(/What name do you go by/)).toHaveValue("Ann");
  });

  it("refuses text in a number question when the field is left", () => {
    render(<FormFill form={form()} mode="answer" onSubmit={jest.fn()} />);
    fireEvent.change(field(/How many monitors/), { target: { value: "two" } });
    expect(screen.queryByText("Type a number")).not.toBeInTheDocument();
    fireEvent.blur(field(/How many monitors/));
    expect(screen.getByText("Type a number")).toBeInTheDocument();
  });

  it("keeps a draft a moment after the last change, once", () => {
    jest.useFakeTimers();
    try {
      const draft = jest.fn().mockResolvedValue(undefined);
      render(<FormFill form={form()} mode="answer" onSaveDraft={draft} onSubmit={jest.fn()} />);
      fireEvent.change(field(/What name do you go by/), { target: { value: "A" } });
      fireEvent.change(field(/What name do you go by/), { target: { value: "An" } });
      expect(draft).not.toHaveBeenCalled();
      act(() => jest.advanceTimersByTime(1000));
      expect(draft).toHaveBeenCalledTimes(1);
      expect(draft).toHaveBeenCalledWith({ name: "An" });
    } finally {
      jest.useRealTimers();
    }
  });

  it("refuses a file over the limit before sending it", () => {
    const upload = jest.fn();
    const { container } = render(<FormFill form={form()} mode="answer" onSubmit={jest.fn()} onUpload={upload} />);
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    const big = new File(["x"], "team-photo.png", { type: "image/png" });
    Object.defineProperty(big, "size", { value: 48 * 1024 * 1024 });
    fireEvent.change(input, { target: { files: [big] } });
    expect(upload).not.toHaveBeenCalled();
    expect(screen.getByText("This file is too big. Files can be up to 10 MB.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText("2 questions need another look")).toBeInTheDocument();
  });

  it("in a preview checks the answers, saves nothing and can be filled in again", () => {
    const draft = jest.fn();
    render(<FormFill form={form()} mode="preview" onSaveDraft={draft} />);
    fireEvent.change(field(/What name do you go by/), { target: { value: "Ann" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText("This was a preview, so nothing was saved.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fill in again" }));
    expect(field(/What name do you go by/)).toHaveValue("");
    expect(draft).not.toHaveBeenCalled();
  });

  it("shows a closed form's end, and an answered one's thanks over it", () => {
    const { rerender } = render(<FormFill form={form({ closedAt: "2026-12-15T10:00:00Z" })} mode="answer" />);
    expect(screen.getByText("This form is closed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Submit" })).not.toBeInTheDocument();
    rerender(<FormFill form={form({ closedAt: "2026-12-15T10:00:00Z", answeredAt: "2026-12-14T10:00:00Z" })} mode="answer" />);
    expect(screen.getByText("Thanks, your answers are in")).toBeInTheDocument();
  });
});
