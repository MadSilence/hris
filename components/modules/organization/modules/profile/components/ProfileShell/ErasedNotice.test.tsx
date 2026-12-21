import { render, screen } from "@testing-library/react";
import { ErasedNotice } from "./ErasedNotice";

describe("ErasedNotice", () => {
  it("says when the data was erased and that nothing can be added", () => {
    render(<ErasedNotice erasedAt="2026-12-01T09:00:00Z"/>);
    expect(screen.getByText(/This person’s data was erased on/)).toBeInTheDocument();
    expect(screen.getByText(/Nothing can be added or changed/)).toBeInTheDocument();
  });
});
