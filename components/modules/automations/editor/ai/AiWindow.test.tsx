import * as React from "react";
import { render } from "@testing-library/react";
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
});
