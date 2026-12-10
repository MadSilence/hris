import * as React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ShareViewButton } from "@/components/ui/SavedViews";
import { showError, showSuccess } from "@/lib/errors/errorToast";

jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));

const renderShare = (name: string | null = null) =>
  render(
    <ShareViewButton href={() => "/calendar?scale=month"} name={name} description="The link opens the calendar as you see it now:">
      <span>Month · from 1 Nov</span>
    </ShareViewButton>,
  );

const open = () => fireEvent.click(screen.getByRole("button", { name: "Share" }));

const setClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

describe("Share on a page of saved views", () => {
  beforeEach(() => jest.clearAllMocks());

  it("opens the product's Share window: the view's name, what the link keeps, no people", () => {
    renderShare("My team");
    open();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Share “My team”" })).toBeInTheDocument();
    expect(within(dialog).getByText("Link to this view")).toBeInTheDocument();
    expect(within(dialog).getByText("Month · from 1 Nov")).toBeInTheDocument();
    expect(within(dialog).getByText("Everyone sees it with their own access.")).toBeInTheDocument();
    expect(within(dialog).queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("shares this view when no view is picked", () => {
    renderShare();
    open();
    expect(screen.getByRole("heading", { name: "Share this view" })).toBeInTheDocument();
  });

  it("copies the page's address and says so", async () => {
    const written: string[] = [];
    setClipboard(async (text) => {
      written.push(text);
    });
    renderShare();
    open();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Link copied"));
    expect(written[0]).toMatch(/\/calendar\?scale=month$/);
  });

  it("says in its own words that the browser refused, never the browser's", async () => {
    setClipboard(async () => {
      throw new DOMException("Failed to execute 'writeText' on 'Clipboard': Write permission denied", "NotAllowedError");
    });
    renderShare();
    open();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showError).toHaveBeenCalled());
    const shown = (jest.mocked(showError).mock.calls[0][0] as Error).message;
    expect(shown).toBe("Couldn’t copy the link: the browser didn’t allow it. The address bar holds the same link.");
  });
});
