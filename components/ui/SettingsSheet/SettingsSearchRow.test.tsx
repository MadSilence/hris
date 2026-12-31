import { fireEvent, render, screen } from "@testing-library/react";
import { SettingsSearchRow } from "./SettingsSearchRow";

it("is cleared by Escape and by the ×, which is there only while something is typed", () => {
  const onQuery = jest.fn();
  const { rerender } = render(<SettingsSearchRow find="Find a role" query="ad" onQuery={onQuery} />);

  fireEvent.keyDown(screen.getByRole("textbox", { name: "Find a role" }), { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(onQuery.mock.calls).toEqual([[""], [""]]);

  rerender(<SettingsSearchRow find="Find a role" query="" onQuery={onQuery} />);
  expect(screen.queryByRole("button")).toBeNull();
});
