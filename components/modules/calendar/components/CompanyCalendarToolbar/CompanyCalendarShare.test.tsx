import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CompanyCalendarShare } from "./CompanyCalendarShare";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import type { AudienceField } from "@/components/audience/fieldCatalog";

jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: null }) }));
jest.mock("@/components/audience/hooks/useFilterValueLabel", () => ({ useFilterValueLabel: () => "" }));
// The window, opened: Radix's portal and presence are not what is under test.
jest.mock("@/components/desact/popover", () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const renderShare = () =>
  render(
    <CompanyCalendarShare
      href={() => "/calendar?scale=month"}
      viewName={null}
      fields={[]}
      filters={[]}
      personField={{} as AudienceField}
      person={null}
      scale="month"
      from="2026-11-01"
    />,
  );

const setClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

describe("Share's Copy link", () => {
  beforeEach(() => jest.clearAllMocks());

  it("copies the board's address and says so", async () => {
    const written: string[] = [];
    setClipboard(async (text) => {
      written.push(text);
    });
    renderShare();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Link copied"));
    expect(written[0]).toMatch(/\/calendar\?scale=month$/);
  });

  it("says in its own words that the browser refused, never the browser's", async () => {
    setClipboard(async () => {
      throw new DOMException("Failed to execute 'writeText' on 'Clipboard': Write permission denied", "NotAllowedError");
    });
    renderShare();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showError).toHaveBeenCalled());
    const shown = (jest.mocked(showError).mock.calls[0][0] as Error).message;
    expect(shown).toBe("Couldn’t copy the link: the browser didn’t allow it. The address bar holds the same link.");
  });
});
