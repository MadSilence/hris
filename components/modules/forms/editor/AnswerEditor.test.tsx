import { fireEvent, render, screen } from "@testing-library/react";
import type { FormQuestion } from "@/models/forms";
import { AnswerEditor, type UpdateQuestions } from "./AnswerEditor";

const question: FormQuestion = {
  id: "q1",
  type: "SINGLE_CHOICE",
  label: "Which one",
  description: null,
  required: true,
  options: ["", ""],
};

describe("AnswerEditor", () => {
  it("renames an option even when the state update runs after the event is over", () => {
    // React runs a state updater later, when the event's currentTarget is already gone.
    const update = jest.fn<void, Parameters<UpdateQuestions>>();
    render(<AnswerEditor question={question} fields={[]} update={update} />);

    fireEvent.change(screen.getByLabelText("Option 1"), { target: { value: "Mac" } });
    const updater = update.mock.calls[0][0];

    expect(updater([question])[0].options).toEqual(["Mac", ""]);
  });
});
