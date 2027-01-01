import { render, screen } from "@testing-library/react";
import type { CompanyState, TrialView } from "@/models/demo";
import { SidebarProvider } from "@/components/desact/sidebar";
import { DemoCard } from "./DemoCard";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

let state: CompanyState | undefined;
let owner = true;
let trial: TrialView | null = null;
let trialLoading = false;

jest.mock("@/components/modules/demo/hooks", () => ({
  useCompanyState: () => ({ data: state }),
  useTrial: (enabled: boolean) => ({ data: enabled && !trialLoading ? trial : undefined, isLoading: enabled && trialLoading }),
}));
jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: owner ? { systemOwner: true } : { systemOwner: false, permissions: {} } }),
}));

const company = (overrides: Partial<CompanyState>): CompanyState => ({
  status: "TRIALING",
  writable: true,
  isDemo: false,
  trialEndsAt: "2026-11-28T10:00:00Z",
  trialDaysLeft: 14,
  readOnlySince: null,
  goLive: null,
  ...overrides,
});

const view = (overrides: Partial<TrialView>): TrialView => ({
  status: "TRIALING",
  startedAt: "2026-12-03T10:00:00Z",
  endsAt: "2026-12-17T10:00:00Z",
  heldUntil: null,
  daysTotal: 14,
  daysLeft: 14,
  creditsTotal: 500,
  creditsUsed: 0,
  person: { name: "Ulia Smirnova", avatarUrl: null },
  ask: null,
  grant: null,
  booking: null,
  ...overrides,
});

const renderCard = (open = true) => render(<DemoCard />, { wrapper: ({ children }) => <SidebarProvider open={open}>{children}</SidebarProvider> });

describe("DemoCard", () => {
  beforeEach(() => {
    owner = true;
    trial = null;
    trialLoading = false;
  });

  it("shows nothing while the trial is read in its last days, so the demo's sentence never flashes first", () => {
    state = company({ isDemo: true, trialDaysLeft: 4 });
    trialLoading = true;
    const { container } = renderCard();
    expect(container).toHaveTextContent("");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("does not wait for the trial before its last days", () => {
    state = company({ isDemo: true, trialDaysLeft: 9 });
    trialLoading = true;
    renderCard();
    expect(screen.getByText("This is a demo company with sample people.")).toBeInTheDocument();
  });

  it("says a demo is a demo and counts the trial's days and offers Go live to the owner", () => {
    state = company({ isDemo: true, trialDaysLeft: 9 });
    trial = view({ daysLeft: 9 });
    renderCard();
    expect(screen.getByText("This is a demo company with sample people.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go live" })).toHaveAttribute("href", "/settings/admin/subscription");
  });

  it("tells a billing admin in the trial's last days when it ends, and offers to ask for more", () => {
    state = company({ trialDaysLeft: 5 });
    trial = view({ daysLeft: 5 });
    renderCard();
    expect(screen.getByText(/Your trial ends in 5 days, on Thu, 17 Dec\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ask for more time" })).toHaveAttribute(
      "href",
      "/settings/admin/subscription?ask=call",
    );
  });

  it("names the note's reader once a note is sent, and no longer offers to ask", () => {
    state = company({ trialDaysLeft: 3 });
    trial = view({
      daysLeft: 3,
      ask: { id: "a1", note: "Hi", noteSentAt: "2026-12-08T10:00:00Z", requestedByEmail: "x@y.z", call: null },
    });
    renderCard();
    expect(screen.getByText(/Ulia has your note/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Ask for more time" })).not.toBeInTheDocument();
  });

  it("shows nothing of the trial to somebody who does not manage billing", () => {
    owner = false;
    state = company({ trialDaysLeft: 2 });
    trial = view({ daysLeft: 2 });
    const { container } = renderCard();
    expect(container).toHaveTextContent("");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows somebody who may not go live the sentence alone, with no button", () => {
    owner = false;
    state = company({ isDemo: true });
    renderCard();
    expect(screen.getByText(/This is a demo company with sample people\./)).toBeInTheDocument();
    expect(screen.queryByText(/account owner/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Go live" })).not.toBeInTheDocument();
  });

  it("says a company whose trial ended is read-only", () => {
    state = company({ status: "READ_ONLY", writable: false, trialDaysLeft: null });
    renderCard();
    expect(screen.getByText(/Your trial has ended\./)).toBeInTheDocument();
  });

  it("follows a request to go live instead of offering it again", () => {
    state = company({ isDemo: true, goLive: "REQUESTED" });
    renderCard();
    expect(screen.getByText(/You asked to go live/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open" })).toBeInTheDocument();
  });

  it("shows nothing for a live company", () => {
    state = company({ status: "ACTIVE", trialDaysLeft: null, trialEndsAt: null });
    const { container } = renderCard();
    expect(container).toHaveTextContent("");
    expect(container.querySelector("svg")).toBeNull();
  });
});
