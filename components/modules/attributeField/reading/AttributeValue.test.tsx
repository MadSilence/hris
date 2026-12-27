import { render, screen } from "@testing-library/react";

import { AttributeValue } from "./AttributeValue";

describe("AttributeValue", () => {
  it("tells an unanswered checkbox from a No", () => {
    const { rerender } = render(<AttributeValue value={null} type="CHECKBOX" label="Remote" />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    rerender(<AttributeValue value={false} type="CHECKBOX" label="Remote" />);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("shows a number with its unit", () => {
    render(<AttributeValue value={5} type="NUMBER" label="Desk" format={{ unit: "kg" }} />);
    expect(screen.getByText("5 kg")).toBeInTheDocument();
  });

  it("keeps a hidden year hidden", () => {
    const { container } = render(<AttributeValue value="1990-03-14" type="DATE" label="Name day" format={{ dateHideYear: true }} />);
    expect(container.textContent).toContain("14");
    expect(container.textContent).not.toMatch(/90/);
  });
});
