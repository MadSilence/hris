import { fireEvent, render, screen } from "@testing-library/react";

import { CurrencyPills } from "./CurrencyPills";

const counts = ["EUR", "USD", "GBP", "CHF", "PLN"].map((currency, i) => ({ currency, people: 50 - i * 10 }));

const openMore = () => {
  const onChange = jest.fn();
  render(<CurrencyPills counts={counts} value={null} onChange={onChange} />);
  fireEvent.click(screen.getByRole("button", { name: "2 more" }));
  return onChange;
};

it("turns “N more” into the search itself, and picks a currency by its name", () => {
  const onChange = openMore();
  const search = screen.getByRole("combobox", { name: "Find a currency" });
  expect(search).toHaveFocus();
  expect(screen.queryByRole("button", { name: "2 more" })).not.toBeInTheDocument();
  expect(screen.getAllByRole("option")).toHaveLength(2);

  fireEvent.change(search, { target: { value: "zloty" } });
  expect(screen.getAllByRole("option")).toHaveLength(1);
  fireEvent.keyDown(search, { key: "Enter" });
  expect(onChange).toHaveBeenCalledWith("PLN");
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
});

it("says what was not found, and Escape brings the pill back with the focus on it", () => {
  const onChange = openMore();
  const search = screen.getByRole("combobox");
  fireEvent.change(search, { target: { value: "yen" } });
  expect(screen.getByText("No currency called “yen”")).toBeInTheDocument();
  fireEvent.keyDown(search, { key: "Escape" });
  expect(screen.getByRole("button", { name: "2 more" })).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
});
