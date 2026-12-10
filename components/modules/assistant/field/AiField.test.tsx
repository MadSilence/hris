import * as React from "react";
import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { AiField, useAiFieldState } from "./AiField";
import { recognitionLanguage } from "./useVoice";
import { useChatDay } from "../state/useChatDay";

const Field: React.FC<{ onSend: (text: string) => void; size?: "big" | "compact" }> = ({ onSend, size }) => {
  const state = useAiFieldState();
  return <AiField state={state} size={size} onSend={(text) => onSend(text)} />;
};

describe("AiField", () => {
  const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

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

    expect(onSend).toHaveBeenCalledWith("Who is out?");
    expect(text).toHaveValue("");
  });
});

describe("the voice's language", () => {
  it("listens for the browser's first language, and falls back to the app's", () => {
    expect(recognitionLanguage("en", ["ru-RU", "en-US"])).toBe("ru-RU");
    expect(recognitionLanguage("ru", [])).toBe("ru");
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
