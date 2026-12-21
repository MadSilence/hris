import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { HolidayCalendarBindingSection } from "./HolidayCalendarBindingSection";
import { previewLines } from "./bindingCopy";
import { translatorFor } from "@/test/nextIntl";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  previewHolidayCalendarBindingAction,
  setHolidayCalendarBindingAction,
} from "@/components/modules/settings/modules/time/publicHolidays/actions/holidayCalendarBindingActions";
import { holidayCalendarBindingsService } from "@/components/modules/settings/modules/time/publicHolidays/services/holidayCalendarBindingsService";
import { showSuccess } from "@/lib/errors/errorToast";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { HolidayCalendarBinding, HolidayCalendarBindingPreview } from "@/models/publicHolidays/binding";

jest.mock("@/components/modules/settings/modules/time/publicHolidays/actions/holidayCalendarBindingActions");
jest.mock("@/components/modules/settings/modules/time/publicHolidays/services/holidayCalendarBindingsService");
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));
const mockGateChecks: unknown[] = [];
jest.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children, allOf }: { children: React.ReactNode; allOf?: unknown }) => {
    mockGateChecks.push(allOf);
    return <>{children}</>;
  },
}));
const calendarList = {
  data: [
    { id: "cal-de", name: "Germany 2026", status: PublicHolidayCalendarStatus.Active },
    { id: "cal-old", name: "Old Calendar", status: PublicHolidayCalendarStatus.Archived },
    { id: "cal-uk", name: "United Kingdom 2026", status: PublicHolidayCalendarStatus.Inactive },
  ],
  error: null,
  isLoading: false,
  refetch: jest.fn(),
};
let calendarListAnswer: Record<string, unknown> = calendarList;
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendars", () => ({
  usePublicHolidayCalendars: () => calendarListAnswer,
}));
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

const unbound: HolidayCalendarBinding = {
  kind: "OFFICE",
  refId: "berlin",
  refName: "Berlin",
  calendarId: null,
  calendarName: null,
  ruleId: null,
  ruleName: null,
  ruleStatus: null,
  inheriting: 0,
};

const bound: HolidayCalendarBinding = {
  ...unbound,
  calendarId: "cal-de",
  calendarName: "Germany 2026",
  ruleId: "rule-1",
  ruleName: "Holiday calendar · Office Berlin → Germany 2026",
  ruleStatus: "ENABLED",
  inheriting: 12,
};

const preview: HolidayCalendarBindingPreview = {
  kind: "OFFICE",
  refId: "berlin",
  calendarId: "cal-de",
  calendarName: "Germany 2026",
  currentRuleId: null,
  members: 17,
  willInherit: 12,
  unchanged: 0,
  alreadyByHand: 3,
  keepOwn: 2,
  outranked: 0,
  losing: 0,
  keepOwnPeople: [{ id: "u1", name: "Fiona Tester" }, { id: "u2", name: "Jana Tester" }],
  outrankedPeople: [],
};

const renderSection = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
      <HolidayCalendarBindingSection kind="OFFICE" refId="berlin" placeName="Berlin" />
    </QueryClientProvider>,
  );

describe("HolidayCalendarBindingSection", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    calendarListAnswer = calendarList;
  });

  it("moves the choice with the arrow keys", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    renderSection();

    await screen.findByText("None");
    fireEvent.click(screen.getByRole("button", { name: "Set calendar" }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: "Germany 2026" }));
    // Held down, not tapped: the group moves focus a tick after the key, and checks only while it is held.
    await user.keyboard("{ArrowDown>}");

    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "United Kingdom 2026" })).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByRole("radio", { name: "Germany 2026" })).toHaveAttribute("aria-checked", "false");
  });

  it("keeps the choice made in the open dialog when the field refetches underneath it", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(bound);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <HolidayCalendarBindingSection kind="OFFICE" refId="berlin" placeName="Berlin" />
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Change" }));
    expect(screen.getByRole("radio", { name: "Germany 2026" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "United Kingdom 2026" }));

    // Somebody else cleared the field meanwhile; the next read says so.
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    await act(() => client.invalidateQueries());
    // The field behind the dialog now reads unbound.
    await screen.findByRole("button", { name: "Set calendar", hidden: true });

    expect(screen.getByRole("radio", { name: "United Kingdom 2026" })).toHaveAttribute("aria-checked", "true");
  });

  it("says the calendars did not load instead of offering only None", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    calendarListAnswer = { data: undefined, error: new Error("The list is down."), isLoading: false, refetch: jest.fn() };
    renderSection();

    await screen.findByText("None");
    fireEvent.click(screen.getByRole("button", { name: "Set calendar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("The list is down.");
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review" })).toBeDisabled();
  });

  it("shows the bound calendar, how many inherit it, and the binding's run log", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(bound);
    renderSection();

    expect(await screen.findByText("Germany 2026")).toBeInTheDocument();
    expect(screen.getByText(/12 people inherit it/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Run log" })).toHaveAttribute("href", "/automations/rule-1");
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
    expect(holidayCalendarBindingsService.get).toHaveBeenCalledWith("OFFICE", "berlin");
  });

  it("says what people get when nothing is bound", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    renderSection();

    expect(await screen.findByText("None")).toBeInTheDocument();
    expect(screen.getByText(/legal entity's calendar, or the company default/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set calendar" })).toBeInTheDocument();
  });

  it("previews the counts before anything is applied, then applies", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    (previewHolidayCalendarBindingAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: preview });
    (setHolidayCalendarBindingAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: bound });
    renderSection();

    await screen.findByText("None");
    fireEvent.click(screen.getByRole("button", { name: "Set calendar" }));
    // An archived calendar is not offered; an inactive one is.
    expect(screen.queryByRole("radio", { name: "Old Calendar" })).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "United Kingdom 2026" })).toBeInTheDocument();
    // Nothing chosen yet: the field already says None, and Review stays pressable — it would only close.
    expect(screen.getByRole("button", { name: "Review" })).toBeEnabled();

    fireEvent.click(screen.getByRole("radio", { name: "Germany 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Review" }));

    expect(await screen.findByText("12 people will get Germany 2026.")).toBeInTheDocument();
    expect(screen.getByText("3 people already have it by hand and will now inherit it.")).toBeInTheDocument();
    expect(screen.getByText("2 people keep their own calendar as an override.")).toBeInTheDocument();
    expect(screen.getByText(/Keeping their own: Fiona Tester, Jana Tester/)).toBeInTheDocument();
    expect(previewHolidayCalendarBindingAction).toHaveBeenCalledWith({ kind: "OFFICE", refId: "berlin", calendarId: "cal-de" });
    expect(setHolidayCalendarBindingAction).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => expect(setHolidayCalendarBindingAction).toHaveBeenCalledWith({
      kind: "OFFICE", refId: "berlin", calendarId: "cal-de",
    }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Holiday calendar set"));
  });

  it("keeps the dialog open with the refusal when the apply is refused", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    (previewHolidayCalendarBindingAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: preview });
    (setHolidayCalendarBindingAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "PH00014",
      errorMessage: "An archived office or legal entity cannot be given a holiday calendar.",
    });
    renderSection();

    await screen.findByText("None");
    fireEvent.click(screen.getByRole("button", { name: "Set calendar" }));
    fireEvent.click(screen.getByRole("radio", { name: "Germany 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    fireEvent.click(await screen.findByRole("button", { name: "Apply" }));

    expect(await screen.findByText("An archived office or legal entity cannot be given a holiday calendar.")).toBeInTheDocument();
    expect(showSuccess).not.toHaveBeenCalled();
  });

  it("says how many more keep their own when the names are fewer than the count", async () => {
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    (previewHolidayCalendarBindingAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.SUCCESS,
      data: { ...preview, keepOwn: 5 },
    });
    renderSection();

    await screen.findByText("None");
    fireEvent.click(screen.getByRole("button", { name: "Set calendar" }));
    fireEvent.click(screen.getByRole("radio", { name: "Germany 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Review" }));

    expect(await screen.findByText("Keeping their own: Fiona Tester, Jana Tester and 3 more people.")).toBeInTheDocument();
  });

  it("asks for the right to edit calendars and the office, not to manage them", async () => {
    mockGateChecks.length = 0;
    (holidayCalendarBindingsService.get as jest.Mock).mockResolvedValue(unbound);
    renderSection();

    await screen.findByText("None");
    expect(mockGateChecks).toContainEqual([
      { resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" },
      { resource: "ORG.OFFICE", action: "EDIT" },
    ]);
  });
});

describe("previewLines", () => {
  const t = translatorFor("timeOff") as unknown as Parameters<typeof previewLines>[2];
  it("names those a more specific binding reaches, and says what clearing does", () => {
    expect(previewLines({ ...preview, kind: "LEGAL_ENTITY", willInherit: 1, alreadyByHand: 0, keepOwn: 0, outranked: 4 }, null, t))
      .toEqual(["1 person will get Germany 2026.", "4 people keep their office's calendar, which comes first."]);
    expect(previewLines({ ...preview, calendarId: null, calendarName: null, losing: 5 }, "Germany 2026", t))
      .toEqual(["5 people will stop inheriting Germany 2026 from today and fall back to the next binding down, if there is one."]);
    expect(previewLines({ ...preview, members: 0 }, null, t)).toEqual(["Nobody works here yet. Whoever joins will get Germany 2026."]);
  });
});
