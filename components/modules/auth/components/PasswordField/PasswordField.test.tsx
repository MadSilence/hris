import * as React from "react";
import { render, screen } from "@testing-library/react";

import { PasswordField } from "./PasswordField";

describe("PasswordField", () => {
  it("never marks a password: it is always required, and a required field carries no mark (RULES-2026-11-30 § 9)", () => {
    render(<PasswordField id="p" label="Password" value="" onChange={jest.fn()} required />);
    expect(screen.getByText("Password").closest("label")).toHaveTextContent(/^Password$/);
  });

  it("never says Optional, whatever the caller passes", () => {
    render(<PasswordField id="p" label="Password" value="" onChange={jest.fn()} />);
    expect(screen.getByText("Password").closest("label")).toHaveTextContent(/^Password$/);
  });
});
