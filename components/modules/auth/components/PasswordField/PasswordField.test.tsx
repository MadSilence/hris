import { render, screen } from "@testing-library/react";

import { PasswordField } from "./PasswordField";

describe("PasswordField", () => {
  it("keeps the label's own words when it is starred", () => {
    render(<PasswordField id="p" label="Password" value="" onChange={jest.fn()} required />);
    expect(screen.getByText("Password").closest("label")).toHaveTextContent(/^Password$/);
  });

  it("says nothing more on a sign-in screen", () => {
    render(<PasswordField id="p" label="Password" value="" onChange={jest.fn()} />);
    expect(screen.getByText("Password").closest("label")).toHaveTextContent(/^Password$/);
  });
});
