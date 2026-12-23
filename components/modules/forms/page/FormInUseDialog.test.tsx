import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { FormSummary } from "@/models/forms";
import { partialMock } from "@/test/types";
import { FormInUseDialog } from "./FormInUseDialog";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const copy = (usedByRef: string | null) => partialMock<FormSummary>({ name: "Welcome (copy)", usedBy: "New joiner", usedByRef });

describe("FormInUseDialog", () => {
  beforeEach(() => push.mockReset());

  it("says which flow sends the copy and opens it", async () => {
    render(<FormInUseDialog form={copy("AUTOMATION:a1")} action="delete" onClose={jest.fn()} />);
    expect(screen.getByText("The New joiner flow sends “Welcome (copy)”. Take it out of the flow first, then delete it.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open the flow" }));
    expect(push).toHaveBeenCalledWith("/automations/a1");
  });

  it("opens the template of a copy a template sends", async () => {
    render(<FormInUseDialog form={copy("TEMPLATE:t1")} action="archive" onClose={jest.fn()} />);
    expect(screen.getByText(/The New joiner template sends .* then archive it\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open the template" }));
    expect(push).toHaveBeenCalledWith("/processes/templates/t1");
  });
});
