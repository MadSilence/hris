import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SalaryOverviewDTO } from "@/models/salary";
import { ForbiddenError } from "@/components/clients/exceptions";
import { resetAmountsHidden } from "../hideAmounts";
import { SalaryTab } from "./SalaryTab";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock("@/components/modules/salary/actions/salaryActions", () => ({}));

jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: () => ({ data: { id: "kate", firstName: "Kate", lastName: "Wilson" } }),
}));

let mockToday = "2026-12-12";
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => mockToday }));

type OverviewResult = { data?: SalaryOverviewDTO; isLoading: boolean; error: unknown; refetch: () => void };
let overviewResult: OverviewResult;
const idle = { mutateAsync: jest.fn(), isPending: false, error: null, reset: jest.fn() };

jest.mock("../hooks/useSalaryQueries", () => ({
  useSalaryOverview: () => overviewResult,
  useSalaryChanges: () => ({ data: undefined, isLoading: true, error: null, refetch: jest.fn() }),
  usePayPeriods: () => ({ data: undefined, isLoading: true, error: null, refetch: jest.fn() }),
  useCreateSalaryChange: () => idle,
  useUpdateSalaryChange: () => idle,
  useDeleteSalaryChange: () => idle,
  useCreateSalaryExtra: () => idle,
  useUpdateSalaryExtra: () => idle,
  useDeleteSalaryExtra: () => idle,
}));

const row = { id: "s1", amount: 4200, currency: "EUR", basis: "MONTH" as const, effectiveFrom: "2026-04-01", reason: null, note: null, createdBy: null, createdAt: null, version: 0 };

const full = (over: Partial<SalaryOverviewDTO> = {}): SalaryOverviewDTO => ({
  view: "FULL",
  canEdit: true,
  canAdd: true,
  current: row,
  monthly: { amount: 4200, currency: "EUR" },
  yearly: { amount: 50400, currency: "EUR" },
  hourly: null,
  lastChange: { effectiveFrom: "2026-04-01", kind: "RAISE", percent: 10.5 },
  scheduled: [],
  history: [
    { effectiveFrom: "2025-10-01", amount: 3800, currency: "EUR", basis: "MONTH", kind: "RAISE", percent: 8.6, scheduled: false },
    { effectiveFrom: "2026-04-01", amount: 4200, currency: "EUR", basis: "MONTH", kind: "RAISE", percent: 10.5, scheduled: false },
  ],
  extras: [
    {
      id: "e1", name: "Lunch card", detail: "Pluxee · topped up monthly", kind: "ALLOWANCE", frequency: "MONTH", amount: 120, currency: "EUR",
      percent: null, percentOf: null, from: "2026-01-01", until: null, yearly: { amount: 1440, currency: "EUR" }, lastPaid: null, paid: false, version: 0,
    },
  ],
  extrasYearly: [{ amount: 1440, currency: "EUR" }],
  currentPeriod: [],
  hasPayPeriods: false,
  defaultCurrency: "EUR",
  ...over,
});

const own = (): SalaryOverviewDTO => ({
  ...full(),
  view: "OWN",
  canEdit: false,
  canAdd: false,
  lastChange: null,
  scheduled: [],
  extras: [],
  extrasYearly: [],
  currentPeriod: [],
  defaultCurrency: null,
});

const show = (data: SalaryOverviewDTO) => {
  overviewResult = { data, isLoading: false, error: null, refetch: jest.fn() };
  return render(<SalaryTab userId="kate" />);
};

beforeEach(() => act(() => resetAmountsHidden()));

describe("Profile › Salary", () => {
  it("opens with every amount hidden, and Show amounts shows them for the visit", () => {
    show(full());
    expect(screen.getAllByText("€ ••••").length).toBeGreaterThan(1);
    expect(screen.queryAllByText(/€4,200|€120/)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    expect(screen.getAllByText("€4,200").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("€ ••••")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Hide amounts" })).toBeInTheDocument();
  });

  it("shows the full tab to whoever holds the right: last change, extras, Change salary, All changes", () => {
    show(full());
    expect(screen.getByText("· last change")).toBeInTheDocument();
    expect(screen.getByText("On top of salary")).toBeInTheDocument();
    expect(screen.getByText("Lunch card")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change salary" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /All changes/ })).toBeInTheDocument();
    expect(screen.getByText("Salary history")).toBeInTheDocument();
  });

  it("gives the person the short view of their own salary — nothing else", () => {
    show(own());
    expect(screen.getByText("Salary history")).toBeInTheDocument();
    expect(screen.queryByText("· last change")).not.toBeInTheDocument();
    expect(screen.queryByText("On top of salary")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change salary" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /All changes/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: "Hour" })).not.toBeInTheDocument();
  });

  it("offers nothing to change without the right to edit", () => {
    show(full({ canEdit: false, canAdd: false }));
    expect(screen.queryByRole("button", { name: "Change salary" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
  });

  it("offers neither Change salary nor Add on somebody who has left, but keeps the extras' Edit", () => {
    const { unmount } = show(full({ canAdd: false }));
    expect(screen.queryByRole("button", { name: "Change salary" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actions for Lunch card" })).toBeInTheDocument();
    unmount();
    show(full({ canAdd: false, extras: [], extrasYearly: [] }));
    expect(screen.queryByRole("button", { name: "Add a bonus or allowance" })).not.toBeInTheDocument();
  });

  it("with nothing on top, puts a quiet Add a bonus or allowance in the panel instead of the card", () => {
    show(full({ extras: [], extrasYearly: [] }));
    expect(screen.queryByText("On top of salary")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add a bonus or allowance" })).toBeInTheDocument();
  });

  it("says there is no salary yet, with Add salary only for whoever may add one", () => {
    const { unmount } = show(full({ current: null, monthly: null, yearly: null, history: [] }));
    expect(screen.getByText("No salary yet")).toBeInTheDocument();
    expect(screen.getByText("Add Kate’s salary to see their pay and how it changes.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add salary" })).toBeInTheDocument();
    unmount();
    show(full({ current: null, monthly: null, yearly: null, history: [], canEdit: false, canAdd: false }));
    expect(screen.queryByRole("button", { name: "Add salary" })).not.toBeInTheDocument();
  });

  it("says it could not load, with Try again", () => {
    overviewResult = { isLoading: false, error: new Error("boom"), refetch: jest.fn() };
    render(<SalaryTab userId="kate" />);
    expect(screen.getByText("We couldn’t load the salary")).toBeInTheDocument();
  });

  it("keeps the salary already read when reading it again fails", () => {
    overviewResult = { data: full(), isLoading: false, error: new Error("boom"), refetch: jest.fn() };
    render(<SalaryTab userId="kate" />);
    expect(screen.getByText("Salary history")).toBeInTheDocument();
  });

  it("writes an hourly rate with its cents wherever it stands", () => {
    const rate = { ...row, amount: 24.25, basis: "HOUR" as const };
    show(full({
      current: rate, hourly: { amount: 24.25, currency: "EUR" }, monthly: { amount: 4203.33, currency: "EUR" },
      scheduled: [{ ...rate, id: "a1", amount: 26.75, effectiveFrom: "2027-04-01", kind: "RAISE", percent: 10.3 }],
      history: [
        { effectiveFrom: "2026-04-01", amount: 24.25, currency: "EUR", basis: "HOUR", kind: "START", percent: null, scheduled: false },
        { effectiveFrom: "2027-04-01", amount: 26.75, currency: "EUR", basis: "HOUR", kind: "RAISE", percent: 10.3, scheduled: true },
      ],
    }));
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    expect(screen.getByText("€24.25")).toBeInTheDocument();
    expect(screen.getByText("€24.25 an hour")).toBeInTheDocument();
    expect(screen.getByText("€26.75 an hour from 1 Apr 2027")).toBeInTheDocument();
    expect(screen.getByText(/€26.75 an hour scheduled/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Month" }));
    expect(screen.getByText("€4,203")).toBeInTheDocument();
  });

  it("says an extra is still to start by the company's day, not the browser's", () => {
    const lunch = { ...full().extras[0], from: "2030-05-02" };
    mockToday = "2030-05-01";
    const { unmount } = show(full({ extras: [lunch] }));
    expect(screen.getByText(/from 2 May 2030/)).toBeInTheDocument();
    unmount();
    mockToday = "2030-05-02";
    show(full({ extras: [lunch] }));
    expect(screen.queryByText(/from 2 May 2030/)).not.toBeInTheDocument();
    mockToday = "2026-12-12";
  });

  it("answers a refusal as a refusal, not a failure", () => {
    overviewResult = { isLoading: false, error: new ForbiddenError("no"), refetch: jest.fn() };
    render(<SalaryTab userId="kate" />);
    expect(screen.queryByText("We couldn’t load the salary")).not.toBeInTheDocument();
  });

  it("keeps the current pay period without attendance: the salary, what is paid with it, no Attendance link", () => {
    const salaryLine = {
      kind: "SALARY" as const, amount: 4200, label: null, detail: null, from: "2026-12-01", to: "2026-12-31", dates: [],
      days: null, minutes: null, rate: null, extraKind: null, correctsPeriodStart: null, correctsKind: null, segments: null,
    };
    const period = (tracksAttendance: boolean) => ({
      periodStart: "2026-12-01", periodEnd: "2026-12-31", status: "OPEN" as const, currency: "EUR", basis: "MONTH" as const,
      salary: 4200, takenOff: 0, added: 150, toBePaid: 4350, loggedMinutes: null, hourlyRate: null, tracksAttendance,
      lines: [salaryLine, { ...salaryLine, kind: "EXTRA" as const, amount: 150, label: "Home office", detail: "Oct–Dec · paid with salary" }],
    });
    const { unmount } = show(full({ currentPeriod: [period(false)] }));
    expect(screen.getByText("Current pay period")).toBeInTheDocument();
    expect(screen.getByText("Monthly salary")).toBeInTheDocument();
    expect(screen.getByText("Home office")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All pay periods" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Attendance/ })).not.toBeInTheDocument();
    unmount();
    show(full({ currentPeriod: [period(true)] }));
    expect(screen.getByRole("link", { name: /Attendance/ })).toBeInTheDocument();
  });

  it("puts several changes ahead behind one pill, each with its own Edit and Cancel", async () => {
    const ahead = (id: string, amount: number, effectiveFrom: string, percent: number) => ({
      ...row, id, amount, effectiveFrom, kind: "RAISE" as const, percent,
    });
    const user = userEvent.setup();
    show(full({ scheduled: [ahead("a1", 4500, "2027-04-01", 7.1), ahead("a2", 4800, "2027-10-01", 6.7)] }));
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    expect(screen.getByText("· next €4,500 from 1 Apr 2027")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Scheduled changes" }));
    expect(screen.getByText("2 scheduled")).toBeInTheDocument();
    expect(screen.getByText("+7.1% from €4,200")).toBeInTheDocument();
    expect(screen.getByText("+6.7% from €4,500")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Edit", "Cancel this change", "Edit", "Cancel this change",
    ]);
    await user.click(screen.getAllByRole("menuitem", { name: "Cancel this change" })[1]);
    // Cancelling the second leaves the first in force from that date: that is what is kept.
    expect(screen.getByText("Kate keeps €4,500. The change from 1 Oct 2027 is not made.")).toBeInTheDocument();
  });

  it("shows a one-off bonus as a row of its own with its date, outside the yearly total", () => {
    const lunch = full().extras[0];
    show(full({
      extras: [lunch, { ...lunch, id: "e2", name: "Referral", detail: null, kind: "BONUS", frequency: "ONCE", amount: 1000, from: "2030-12-15", yearly: { amount: 0, currency: "EUR" } }],
    }));
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    expect(screen.getByText("Referral")).toBeInTheDocument();
    expect(screen.getByText("once on 15 Dec 2030")).toBeInTheDocument();
    expect(screen.getByText("€1,440")).toBeInTheDocument();
  });

  it("keeps the single scheduled change's own look", () => {
    show(full({ scheduled: [{ ...row, id: "a1", amount: 4500, effectiveFrom: "2027-04-01", kind: "RAISE", percent: 7.1 }] }));
    expect(screen.getByText("· scheduled")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Scheduled changes" })).not.toBeInTheDocument();
  });

  it("shows whole amounts on the cards and hidden ones without a sign", () => {
    const period = {
      periodStart: "2026-12-01", periodEnd: "2026-12-31", status: "OPEN" as const, currency: "EUR", basis: "MONTH" as const,
      salary: 4200, takenOff: 0, added: 150.92, toBePaid: 4350.92, loggedMinutes: null, hourlyRate: null, tracksAttendance: false,
      lines: [{
        kind: "EXTRA" as const, amount: 150.92, label: "Home office", detail: null, from: null, to: null, dates: [], days: null,
        minutes: null, rate: null, extraKind: "ALLOWANCE" as const, correctsPeriodStart: null, correctsKind: null, segments: null,
      }],
    };
    show(full({ currentPeriod: [period] }));
    expect(screen.queryByText(/^[+−]€ ••••$/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    expect(screen.getByText("+€151")).toBeInTheDocument();
    expect(screen.getByText("€4,351")).toBeInTheDocument();
  });
});
