import { render, screen } from "@testing-library/react";

import { PasswordRuleTicks } from "./PasswordRuleTicks";

const met = (value: string) => {
  const { unmount } = render(<PasswordRuleTicks value={value} />);
  const line = screen.getByText("At least 12 characters");
  const answer = [line.dataset.met, line.querySelector("svg")?.getAttribute("class")?.includes("text-danger")];
  unmount();
  return answer;
};

describe("PasswordRuleTicks", () => {
  it("has a red cross until twelve characters are typed, then a green tick", () => {
    expect(met("")).toEqual(["false", true]);
    expect(met("elevenchars")).toEqual(["false", true]);
    expect(met("twelve chars")).toEqual(["true", false]);
  });
});
