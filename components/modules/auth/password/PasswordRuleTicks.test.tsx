import { render, screen } from "@testing-library/react";

import { PasswordRuleTicks } from "./PasswordRuleTicks";

const rule = (value: string) => {
  const { unmount } = render(<PasswordRuleTicks value={value} />);
  const className = screen.getByText("At least 12 characters").className;
  unmount();
  return className;
};

describe("PasswordRuleTicks", () => {
  it("is quiet until something is typed, red while it is too short, green once it is long enough", () => {
    expect(rule("")).toContain("text-tertiary");
    expect(rule("elevenchars")).toContain("text-danger-text");
    expect(rule("twelve chars")).toContain("text-status-approved-text");
  });
});
