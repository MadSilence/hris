import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { askHubPageAgainAction } from "../actions";
import { AskAgainDialog } from "./AskAgainDialog";

jest.mock("../actions", () => ({ askHubPageAgainAction: jest.fn() }));

describe("AskAgainDialog", () => {
  beforeEach(() => jest.mocked(askHubPageAgainAction).mockReset());

  it("asks everyone again with no date unless one is picked, then closes", async () => {
    jest.mocked(askHubPageAgainAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { versionNo: 3, revisionNo: 4 } });
    const onOpenChange = jest.fn();
    const onAsked = jest.fn();
    render(<AskAgainDialog open onOpenChange={onOpenChange} pageId="p1" pageTitle="Leave policy" onAsked={onAsked} />);

    expect(screen.getByRole("heading", { name: "Ask everyone to agree again?" })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ask everyone again" })));

    expect(askHubPageAgainAction).toHaveBeenCalledWith({ id: "p1", agreeBy: null });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onAsked).toHaveBeenCalledTimes(1);
  });

  it("stays open with the refusal on its own line", async () => {
    jest.mocked(askHubPageAgainAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "This page does not ask anyone to agree to it." });
    const onOpenChange = jest.fn();
    render(<AskAgainDialog open onOpenChange={onOpenChange} pageId="p1" pageTitle="Leave policy" onAsked={jest.fn()} />);

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ask everyone again" })));

    expect(screen.getByText("This page does not ask anyone to agree to it.")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
