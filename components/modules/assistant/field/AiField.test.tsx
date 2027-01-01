import * as React from "react";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { AiField, useAiFieldState } from "./AiField";
import { recognitionLanguage } from "./useVoice";
import type { AttachedFile } from "@/models/assistant";
import { useChatDay } from "../state/useChatDay";

// jsdom's File cannot read its text.
const textFile = Object.assign(new File(["Day one"], "checklist.txt", { type: "text/plain" }), { text: async () => "Day one" });

const Field: React.FC<{ onSend: (text: string, files: AttachedFile[]) => void; size?: "big" | "compact" }> = ({ onSend, size }) => {
  const state = useAiFieldState();
  return <AiField state={state} size={size} takesFiles onSend={onSend} />;
};
const TextOnly: React.FC<{ size?: "big" | "compact" }> = ({ size }) => <AiField state={useAiFieldState()} size={size} onSend={jest.fn()} />;

describe("AiField", () => {
  const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  it("hands over the files with the text, and has no + where nobody reads them", async () => {
    const onSend = jest.fn();
    const { container, unmount } = render(<Field onSend={onSend} />);
    fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [textFile] } });
    await screen.findByRole("button", { name: /checklist\.txt/ });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledWith("", [expect.objectContaining({ name: "checklist.txt" })]);
    unmount();
    for (const size of ["big", "compact"] as const) {
      const only = render(<TextOnly size={size} />);
      expect(screen.queryByRole("button", { name: "Attach a file" })).toBeNull();
      only.unmount();
    }
  });

  it("starts the compact row with + and ends it with Send", () => {
    render(<Field onSend={jest.fn()} />);

    const attach = screen.getByRole("button", { name: "Attach a file" });
    const text = screen.getByLabelText("Message noddo");
    expect(follows(attach, text)).toBe(true);
    expect(follows(text, screen.getByRole("button", { name: "Send" }))).toBe(true);
  });

  it("puts the big box's text above a row of + then Send", () => {
    render(<Field onSend={jest.fn()} size="big" />);

    const attach = screen.getByRole("button", { name: "Attach a file" });
    expect(follows(screen.getByLabelText("Message noddo"), attach)).toBe(true);
    expect(follows(attach, screen.getByRole("button", { name: "Send" }))).toBe(true);
  });

  it("sends on Enter, keeps Shift + Enter for a new line, and empties after sending", () => {
    const onSend = jest.fn();
    render(<Field onSend={onSend} />);
    const text = screen.getByLabelText("Message noddo");

    fireEvent.change(text, { target: { value: "Who is out?" } });
    fireEvent.keyDown(text, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(text, { key: "Enter" });

    expect(onSend).toHaveBeenCalledWith("Who is out?", []);
    expect(text).toHaveValue("");
  });
});

describe("dictation", () => {
  type Heard = { resultIndex: number; results: { transcript: string }[][] };
  const recogniser = { onresult: null as ((event: Heard) => void) | null, start: jest.fn(), stop: jest.fn(), abort: jest.fn() };
  const hear = (words: string) => act(() => recogniser.onresult?.({ resultIndex: 0, results: [[{ transcript: words }]] }));
  beforeEach(() => Object.assign(window, { SpeechRecognition: jest.fn(() => recogniser) }));
  afterEach(() => Object.assign(window, { SpeechRecognition: undefined }));

  it("takes the last words after it is kept, and none once the text was sent", () => {
    render(<Field onSend={jest.fn()} />);
    const text = screen.getByLabelText("Message noddo");
    fireEvent.click(screen.getByRole("button", { name: "Speak" }));
    hear("who is");
    fireEvent.click(screen.getByRole("button", { name: "Keep the words" }));
    hear("Who is out?");
    expect(text).toHaveValue("Who is out?");
    fireEvent.keyDown(text, { key: "Enter" });
    hear("Who is out? Today");
    expect(text).toHaveValue("");
  });
});

describe("the voice's language", () => {
  it("listens for the browser's first language, and falls back to the app's", () => {
    expect(recognitionLanguage("en", ["de-DE", "en-US"])).toBe("de-DE");
    expect(recognitionLanguage("de", [])).toBe("de");
  });
});

describe("a chat's day", () => {
  it("is Today, then the weekday for six days, then the date", () => {
    const { result } = renderHook(() => useChatDay());
    const today = new Date(2026, 11, 10, 15, 0);

    expect(result.current(new Date(2026, 11, 10, 9, 0).toISOString(), today)).toBe("Today");
    expect(result.current(new Date(2026, 11, 4, 9, 0).toISOString(), today)).toBe("Fri");
    expect(result.current(new Date(2026, 10, 24, 9, 0).toISOString(), today)).toBe("24 Nov");
  });
});
