import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { DecimalInput } from "./DecimalInput";
import { readDecimal } from "./readDecimal";

let pageLocale = "ru-RU";
jest.mock("@/lib/date", () => ({
  ...jest.requireActual("@/lib/date"),
  useDisplayLocale: () => pageLocale,
}));

const Field = ({ initial = "", onStored }: { initial?: string; onStored: (v: string) => void }) => {
  const [value, setValue] = React.useState(initial);
  return (
    <DecimalInput
      aria-label="Years"
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onStored(v);
      }}
    />
  );
};

describe("DecimalInput", () => {
  afterEach(() => {
    pageLocale = "ru-RU";
  });

  it("stores a Russian decimal comma as the fraction, not as a lost character", () => {
    const stored = jest.fn();
    render(<Field onStored={stored} />);
    fireEvent.change(screen.getByLabelText("Years"), { target: { value: "1 200,5" } });
    expect(stored).toHaveBeenLastCalledWith("1200.5");
    expect(screen.getByLabelText("Years")).toHaveValue("1 200,5");
  });

  it("shows a stored value the page's way", () => {
    render(<Field initial="5.25" onStored={jest.fn()} />);
    expect(screen.getByLabelText("Years")).toHaveValue("5,25");
  });

  it("reads English grouping commas as grouping", () => {
    pageLocale = "en-GB";
    const stored = jest.fn();
    render(<Field onStored={stored} />);
    fireEvent.change(screen.getByLabelText("Years"), { target: { value: "1,200.5" } });
    expect(stored).toHaveBeenLastCalledWith("1200.5");
  });

  it("hands up what is not a number as typed, for the field's check to refuse", () => {
    expect(readDecimal("12abc", ",")).toBe("12abc");
    expect(readDecimal("1200.5", ",")).toBe("1200.5");
    expect(readDecimal("-3,5", ",")).toBe("-3.5");
  });
});
