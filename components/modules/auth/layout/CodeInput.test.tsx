import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { CodeInput } from "./AuthPieces";

const Harness = ({ sent }: { sent: (code: string) => void }) => {
  const [code, setCode] = useState("");
  const [refused, setRefused] = useState(false);
  return (
    <CodeInput
      label="Code"
      value={code}
      invalid={refused}
      onChange={(next) => {
        setCode(next);
        setRefused(false);
      }}
      onComplete={(next) => {
        sent(next);
        setRefused(true);
      }}
    />
  );
};

describe("CodeInput", () => {
  it("sends a refused code typed anew once, not on every digit", () => {
    const sent = jest.fn();
    render(<Harness sent={sent} />);
    const type = (code: string) => {
      screen.getByLabelText("Code 1").focus();
      for (const digit of code) {
        const box = document.activeElement as HTMLInputElement;
        fireEvent.change(box, { target: { value: box.value + digit } });
      }
    };

    type("111111");
    type("829380");

    expect(sent.mock.calls).toEqual([["111111"], ["829380"]]);
  });
});
