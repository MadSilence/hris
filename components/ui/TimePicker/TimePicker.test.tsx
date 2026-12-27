import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { TimePicker } from "./TimePicker";
import { parseTyped } from "./parseTime";

let dateStyle: "US" | "EUROPEAN" = "EUROPEAN";
jest.mock("@/components/providers/CompanyDataProvider/companyDataContext", () => ({
  useOptionalCompanyData: () => ({ company: { dateStyle } }),
}));

const changes: string[] = [];
const Field = ({ initial }: { initial: string }) => {
  const [value, setValue] = useState(initial);
  return (
    <TimePicker
      value={value}
      ariaLabel="From"
      onChange={(next) => {
        changes.push(next);
        setValue(next);
      }}
    />
  );
};

const field = (initial: string) =>
  render(
    <NextIntlClientProvider locale="en" messages={{ common: { timePicker: { half: "AM or PM", am: "AM", pm: "PM" } } }}>
      <Field initial={initial} />
    </NextIntlClientProvider>,
  );

const input = () => screen.getByRole("textbox", { name: "From" }) as HTMLInputElement;

beforeEach(() => {
  changes.length = 0;
});

describe("TimePicker", () => {
  it("is a typed field on the 24-hour clock in a European company, with no switch", () => {
    dateStyle = "EUROPEAN";
    field("13:30");
    expect(input().value).toBe("13:30");
    expect(screen.queryByRole("radiogroup")).toBeNull();
    fireEvent.change(input(), { target: { value: "9.15" } });
    expect(changes.at(-1)).toBe("09:15");
  });

  it("reads 9:00 with AM | PM inside in a US company", () => {
    dateStyle = "US";
    field("13:30");
    expect(input().value).toBe("1:30");
    expect(screen.getByRole("radio", { name: "PM" })).toHaveAttribute("aria-checked", "true");
  });

  it("moves the time to the other half when the switch is clicked", () => {
    dateStyle = "US";
    field("09:00");
    fireEvent.click(screen.getByRole("radio", { name: "PM" }));
    expect(changes.at(-1)).toBe("21:00");
  });

  it("sets PM by itself from 6:30 pm or 18:30", () => {
    dateStyle = "US";
    field("");
    fireEvent.change(input(), { target: { value: "6:30 pm" } });
    expect(changes.at(-1)).toBe("18:30");
    fireEvent.change(input(), { target: { value: "18:30" } });
    expect(changes.at(-1)).toBe("18:30");
    expect(screen.getByRole("radio", { name: "PM" })).toHaveAttribute("aria-checked", "true");
  });

  it("keeps the afternoon while a time is half typed", () => {
    dateStyle = "US";
    field("18:00");
    fireEvent.change(input(), { target: { value: "6:" } });
    expect(changes.at(-1)).toBe("6:");
    fireEvent.change(input(), { target: { value: "6:30" } });
    expect(changes.at(-1)).toBe("18:30");
  });
});

describe("a TimePicker whose value a preset sets", () => {
  it("keeps the new half while the time is retyped", () => {
    dateStyle = "US";
    const onChange = jest.fn();
    const picker = (value: string) => <TimePicker value={value} ariaLabel="From" onChange={onChange} />;
    const { rerender } = render(picker("09:00"));
    rerender(picker("17:00"));
    fireEvent.change(input(), { target: { value: "5:" } });
    rerender(picker("5:"));
    fireEvent.change(input(), { target: { value: "5:30" } });
    expect(onChange).toHaveBeenLastCalledWith("17:30");
  });
});

describe("what a typed time reads as", () => {
  it.each([
    ["9", false, "09:00"],
    ["930", false, "09:30"],
    ["09:30", false, "09:30"],
    ["23:59", false, "23:59"],
    ["6:30 pm", false, "18:30"],
    ["12 am", true, "00:00"],
    ["12:15 PM", true, "12:15"],
  ])("%s", (typed, twelve, expected) => {
    expect(parseTyped(typed, twelve, "am")?.value).toBe(expected);
  });

  it.each(["24:00", "9:60", "13 pm", "nine", ""])("refuses %s", (typed) => {
    expect(parseTyped(typed, false, "am")).toBeNull();
  });
});
