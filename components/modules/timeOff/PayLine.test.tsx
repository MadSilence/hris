import { render } from "@testing-library/react";
import { PayLine } from "./PayLine";

jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: { name: "Acme" } }),
}));

describe("PayLine", () => {
  it("says how many days are paid while asking", () => {
    const { container } = render(<PayLine unpaidFrom="2026-12-10" paidFirstDays={3} startDate="2026-12-07" />);
    expect(container).toHaveTextContent("Acme pays for the first 3 days. From Thu, 10 Dec this time off isn’t paid by Acme.");
  });

  it("names the paid days once it is asked for", () => {
    const { container, rerender } = render(<PayLine unpaidFrom="2026-12-03" startDate="2026-11-30" />);
    expect(container).toHaveTextContent("Acme pays for Mon, 30 Nov – Wed, 2 Dec. From Thu, 3 Dec this time off isn’t paid by Acme.");
    rerender(<PayLine unpaidFrom="2026-12-01" startDate="2026-11-30" />);
    expect(container).toHaveTextContent("Acme pays for Mon, 30 Nov. From Tue, 1 Dec");
  });
});
