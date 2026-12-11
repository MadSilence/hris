import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { TimePicker } from "./TimePicker";

let dateStyle: "US" | "EUROPEAN" = "EUROPEAN";
jest.mock("@/components/providers/CompanyDataProvider/companyDataContext", () => ({
  useOptionalCompanyData: () => ({ company: { dateStyle } }),
}));

const field = () =>
  render(
    <NextIntlClientProvider locale="en" messages={{ common: { timePicker: { hour: "Hour", minute: "Minute" } } }}>
      <TimePicker value="13:30" onChange={() => {}} ariaLabel="From" />
    </NextIntlClientProvider>,
  );

describe("TimePicker", () => {
  it("shows a time on the 24-hour clock in a European company", () => {
    dateStyle = "EUROPEAN";
    field();
    expect(screen.getByRole("button", { name: "From" })).toHaveTextContent("13:30");
  });

  it("shows a time on the 12-hour clock in a US company", () => {
    dateStyle = "US";
    field();
    expect(screen.getByRole("button", { name: "From" })).toHaveTextContent("1:30 PM");
  });
});
