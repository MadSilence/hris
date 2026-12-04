import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { CurrencyMenu } from "./CurrencyMenu";

jest.mock("@/components/modules/currencies/hooks", () => ({
  useAllowedCurrencies: () => ({ data: [{ code: "EUR" }, { code: "USD" }, { code: "GBP" }, { code: "CHF" }] }),
}));
jest.mock("@/lib/date", () => ({ useDisplayLocale: () => "en" }));

beforeAll(() => {
  Object.defineProperty(global, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  });
  Element.prototype.scrollIntoView = jest.fn();
});

const Harness = ({ onChange }: { onChange: (code: string) => void }) => {
  const [open, setOpen] = useState(true);
  return (
    <CurrencyMenu
      value="EUR"
      onChange={onChange}
      open={open}
      onOpenChange={setOpen}
      renderField={(trigger) => <div>{trigger}</div>}
      trigger={<button type="button">EUR</button>}
    />
  );
};

describe("CurrencyMenu", () => {
  // Walk 2026-12-02: with the search narrowed to one currency, Enter did nothing — no way to pick without the mouse.
  it("picks the only match on Enter", () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} />);
    const search = screen.getByRole("textbox");
    fireEvent.change(search, { target: { value: "gbp" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("GBP");
  });

  it("moves through the list with the arrows and picks on Enter", () => {
    const onChange = jest.fn();
    render(<Harness onChange={onChange} />);
    const search = screen.getByRole("textbox");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("USD");
  });
});
