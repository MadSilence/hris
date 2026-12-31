import { render, screen } from "@testing-library/react";
import { SettingsList } from "./SettingsList";

it("does not say nothing was found before the list has loaded", () => {
  render(
    <SettingsList find="Find" query="ber" onQuery={jest.fn()} columns={[{ label: "Name", width: "1fr" }]} loading nothingFound>
      {null}
    </SettingsList>,
  );
  expect(screen.queryByText(/ber/)).not.toBeInTheDocument();
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
});
