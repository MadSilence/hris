import * as React from "react";
import { render, screen } from "@testing-library/react";
import type { AutomationDefinition } from "@/models/automations";
import { AiWindow } from "./AiWindow";

describe("AiWindow", () => {
  const original = Element.prototype.scrollIntoView;
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });

  it("opens and closes when scrollIntoView returns a Promise, as Chromium's now does", () => {
    // The effect must not hand scrollIntoView's Promise back to React as its clean-up: closing or re-rendering the
    // window then broke the page with "destroy is not a function".
    Element.prototype.scrollIntoView = jest.fn(() => Promise.resolve()) as unknown as typeof original;
    const props = { onSubmit: jest.fn(), onUndo: jest.fn() };
    const { rerender, unmount } = render(<AiWindow turns={[]} {...props} />);
    rerender(<AiWindow turns={[{ id: 1, prompt: "Tell HR", reply: { kind: "notConnected" } }]} {...props} />);
    expect(() => unmount()).not.toThrow();
  });

  it("says nothing about changes, and offers no undo, when the reply changed no step", () => {
    const definition = { steps: [] } as unknown as AutomationDefinition;
    const turn = (changedSteps: number) => ({
      id: 1,
      prompt: "Tell HR",
      reply: { kind: "cantDo" as const, message: "Cannot", definition, changedSteps },
    });
    const { rerender } = render(<AiWindow turns={[turn(0)]} onSubmit={jest.fn()} onUndo={jest.fn()} />);
    expect(screen.queryByRole("button", { name: /undo/i })).toBeNull();
    rerender(<AiWindow turns={[turn(2)]} onSubmit={jest.fn()} onUndo={jest.fn()} />);
    expect(screen.getByRole("button", { name: /undo/i })).toBeTruthy();
  });

  it("opened from a draft card, goes on under Opened from Chat instead of the intro", () => {
    render(<AiWindow turns={[]} fromChat onSubmit={jest.fn()} onUndo={jest.fn()} />);
    expect(screen.getByText("Opened from Chat")).toBeTruthy();
    expect(screen.queryByText("Describe a change, noddo drafts it.")).toBeNull();
  });
});
