import { render, screen } from "@testing-library/react";

import { CompanyDataContext, type CompanyDataContextValue } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { partialMock } from "@/test/types";
import { DayHeader } from "./DayHeader";

const header = (workingDays?: string[]) =>
  render(
    <CompanyDataContext.Provider value={partialMock<CompanyDataContextValue>({ company: partialMock<NonNullable<CompanyDataContextValue["company"]>>({ workingDays }) })}>
      <DayHeader dates={["2026-11-20", "2026-11-22"]} today="2026-12-01" column={36} />
    </CompanyDataContext.Provider>,
  );

describe("DayHeader", () => {
  it("dims the days the company does not work, not Saturday and Sunday", () => {
    header(["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY"]);
    expect(screen.getByText("20")).toHaveClass("text-disabled");
    expect(screen.getByText("22")).not.toHaveClass("text-disabled");
  });

  it("dims the weekend while the company's week is not known", () => {
    header();
    expect(screen.getByText("20")).not.toHaveClass("text-disabled");
    expect(screen.getByText("22")).toHaveClass("text-disabled");
  });
});
