import { render, screen } from "@testing-library/react";
import { EarlierLines } from "./EarlierLines";

describe("EarlierLines", () => {
  it("shows noddo's earlier words as the chat shows them, not their marks", () => {
    render(
      <EarlierLines
        lines={[
          { id: "1", role: "me", text: "headcount by department" },
          { id: "2", role: "noddo", text: "The company has **55 people**." },
        ]}
      />
    );
    expect(screen.getByText("55 people").tagName).toBe("STRONG");
    expect(screen.queryByText(/\*\*/)).toBeNull();
  });
});
