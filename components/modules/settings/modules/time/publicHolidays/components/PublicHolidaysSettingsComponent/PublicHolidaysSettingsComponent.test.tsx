import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PublicHolidaysSettingsComponent } from "./PublicHolidaysSettingsComponent";
import {
  PublicHolidayCalendarSourceType,
  PublicHolidayCalendarStatus,
  PublicHolidayCalendarWeekendSubstitution,
} from "@/api/modules/publicHolidays/calendars/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { showError } from "@/lib/errors/errorToast";

jest.mock("@/components/modules/archive/useArchiveImpact", () => ({
  useArchiveImpact: () => ({ data: undefined, isLoading: false, isError: false }),
  useRestoreImpact: () => ({ data: undefined, isLoading: false, isError: false }),
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

// The template picker fetches through react-query; it has nothing to do with the row menu.
jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/components/modals/ChoosePublicHolidayTemplateModal",
  () => ({ ChoosePublicHolidayTemplateModal: () => null }),
);

// The company default's Holiday calendar field reads through react-query; it is tested on its own.
jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding",
  () => ({ HolidayCalendarBindingSection: () => null }),
);

// Access comes from a query these tests do not set up: MANAGE adds Delete to the row menu.
const mockRights = { manage: true };
jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/hooks/useCanDeletePublicHolidayCalendars",
  () => ({
    useCanDeletePublicHolidayCalendars: () => mockRights.manage,
  }),
);
// The delete dialog's counts are fetched when it opens; the menu does not depend on them.
jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendarDeleteImpact",
  () => ({ usePublicHolidayCalendarDeleteImpact: () => ({ data: undefined, isLoading: false, isError: false }) }),
);

const mutations = {
  duplicate: jest.fn(),
  archive: jest.fn(),
  restore: jest.fn(),
  remove: jest.fn(),
  activate: jest.fn(),
  deactivate: jest.fn(),
};

const mutation = (mutate: jest.Mock) => ({
  mutate,
  isPending: false,
  isError: false,
});

jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn() }));

jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/hooks/useDuplicatePublicHolidayCalendar",
  () => ({ useDuplicatePublicHolidayCalendar: () => mutation(mutations.duplicate) }),
);
jest.mock(
  "@/components/modules/settings/modules/time/publicHolidays/hooks/useCalendarStatusMutations",
  () => ({
    useArchivePublicHolidayCalendar: () => mutation(mutations.archive),
    useRestorePublicHolidayCalendar: () => mutation(mutations.restore),
    useDeletePublicHolidayCalendar: () => mutation(mutations.remove),
    useActivatePublicHolidayCalendar: () => mutation(mutations.activate),
    useDeactivatePublicHolidayCalendar: () => mutation(mutations.deactivate),
  }),
);

const calendar = (overrides: Partial<PublicHolidayCalendar> = {}): PublicHolidayCalendar => ({
  id: "cal-1",
  name: "Germany",
  status: PublicHolidayCalendarStatus.Active,
  sourceType: PublicHolidayCalendarSourceType.Manual,
  sourceExternalId: null,
  sourceCountryCode: "DE",
  sourceRegionCode: null,
  weekendSubstitution: PublicHolidayCalendarWeekendSubstitution.None,
  autoFillEnabled: true,
  archivedAt: null,
  archivedBy: null,
  holidayCount: 12,
  years: [2026, 2027],
  ...overrides,
});

const openRowMenu = async (name: string) => {
  const user = userEvent.setup();
  const row = screen.getByRole("link", { name }).closest("tr");
  await user.click(within(row as HTMLElement).getByRole("button", { name: "Calendar actions" }));
  return user;
};

describe("PublicHolidaysSettingsComponent — activating and deactivating", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRights.manage = true;
  });

  it("offers Deactivate for an active calendar", async () => {
    render(<PublicHolidaysSettingsComponent calendars={[calendar()]} isLoading={false} />);

    await openRowMenu("Germany");

    expect(screen.getByRole("menuitem", { name: "Deactivate" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Activate" })).not.toBeInTheDocument();
  });

  it("offers Activate for an inactive calendar", async () => {
    render(
      <PublicHolidaysSettingsComponent
        calendars={[calendar({ status: PublicHolidayCalendarStatus.Inactive })]}
        isLoading={false}
      />,
    );

    await openRowMenu("Germany");

    expect(screen.getByRole("menuitem", { name: "Activate" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Deactivate" })).not.toBeInTheDocument();
  });

  it("activates straight away — switching a calendar on takes nothing away", async () => {
    render(
      <PublicHolidaysSettingsComponent
        calendars={[calendar({ status: PublicHolidayCalendarStatus.Inactive })]}
        isLoading={false}
      />,
    );

    const user = await openRowMenu("Germany");
    await user.click(screen.getByRole("menuitem", { name: "Activate" }));

    expect(mutations.activate).toHaveBeenCalledWith({ id: "cal-1" }, expect.anything());
  });

  it("puts a refused activation on the card — the menu that asked has closed", async () => {
    const refusal = new Error("The calendar is archived");
    mutations.activate.mockImplementation((_payload, options: { onError?: (error: Error) => void }) => {
      options.onError?.(refusal);
    });
    render(
      <PublicHolidaysSettingsComponent
        calendars={[calendar({ status: PublicHolidayCalendarStatus.Inactive })]}
        isLoading={false}
      />,
    );

    const user = await openRowMenu("Germany");
    await user.click(screen.getByRole("menuitem", { name: "Activate" }));

    expect(showError).toHaveBeenCalledWith(refusal);
  });

  it("asks before deactivating, then deactivates", async () => {
    render(<PublicHolidaysSettingsComponent calendars={[calendar()]} isLoading={false} />);

    const user = await openRowMenu("Germany");
    await user.click(screen.getByRole("menuitem", { name: "Deactivate" }));

    // The dialog has to say what it costs: assigned people quietly start working those days again.
    expect(screen.getByText(/no longer count as holidays/i)).toBeInTheDocument();
    expect(mutations.deactivate).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Deactivate" }));

    expect(mutations.deactivate).toHaveBeenCalledWith({ id: "cal-1" }, expect.anything());
  });

  it("shows neither on an archived calendar — it has to be unarchived first", async () => {
    render(
      <PublicHolidaysSettingsComponent
        calendars={[calendar({ status: PublicHolidayCalendarStatus.Archived })]}
        isLoading={false}
      />,
    );

    const user = await userEvent.setup();
    await user.click(screen.getByRole("button", { name: /^Archived \d/ }));
    await openRowMenu("Germany");

    expect(screen.getByRole("menuitem", { name: "Unarchive" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Activate" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Deactivate" })).not.toBeInTheDocument();
  });
});

describe("PublicHolidaysSettingsComponent — rights", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRights.manage = true;
  });

  it("offers Delete of a calendar to a MANAGE holder", async () => {
    render(<PublicHolidaysSettingsComponent calendars={[calendar()]} isLoading={false} />);

    await openRowMenu("Germany");

    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeInTheDocument();
  });

  it("keeps Delete from an editor who may not manage — the rest of the menu stays", async () => {
    mockRights.manage = false;
    render(<PublicHolidaysSettingsComponent calendars={[calendar()]} isLoading={false} />);

    await openRowMenu("Germany");

    expect(screen.getByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Delete" })).not.toBeInTheDocument();
  });
});
