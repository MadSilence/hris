import { render, screen } from "@testing-library/react";
import { EditorAiWindow } from "./EditorAiWindow";
import type { EditorAiTurn } from "./useEditorAi";

const words = { notConnected: "Not connected", error: "Broke", drafted: "Review it" };
const ai = (turns: EditorAiTurn[], fromChat = false) => ({ turns, ask: jest.fn(), undo: jest.fn(), earlier: [], fromChat });
const start = <p>Describe a change</p>;

describe("EditorAiWindow", () => {
  const original = Element.prototype.scrollIntoView;
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });

  it("opens and closes when scrollIntoView returns a Promise, as Chromium's now does", () => {
    // The effect must not hand scrollIntoView's Promise back to React as its clean-up: closing or re-rendering the
    // window then broke the page with "destroy is not a function".
    Element.prototype.scrollIntoView = jest.fn(() => Promise.resolve()) as unknown as typeof original;
    const { rerender, unmount } = render(<EditorAiWindow ai={ai([])} words={words} start={start} />);
    rerender(<EditorAiWindow ai={ai([{ id: 1, prompt: "Tell HR", reply: { kind: "notConnected" }, canUndo: false }])} words={words} start={start} />);
    expect(screen.getByText("Not connected")).toBeInTheDocument();
    expect(() => unmount()).not.toThrow();
  });

  it("opened from a draft card, goes on under Opened from Chat instead of its start", () => {
    render(<EditorAiWindow ai={ai([], true)} words={words} start={start} />);
    expect(screen.getByText("Opened from Chat")).toBeInTheDocument();
    expect(screen.queryByText("Describe a change")).toBeNull();
  });
});
