import { render, screen } from "@testing-library/react";
import { TooltipProvider } from "@/components/desact/tooltip";
import { MiddleTruncate } from "./MiddleTruncate";

describe("MiddleTruncate", () => {
  it("reads as the whole name and draws its ending apart", () => {
    render(
      <TooltipProvider>
        <MiddleTruncate text="Employment contract – Anna Smith final v3.pdf" />
      </TooltipProvider>,
    );
    expect(screen.getByLabelText("Employment contract – Anna Smith final v3.pdf")).toBeInTheDocument();
    expect(screen.getByText("final v3.pdf")).toBeInTheDocument();
  });
});
