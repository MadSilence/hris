import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { partialMock } from "@/test/types";
import { PublicHolidaysSettingsComponent } from "./PublicHolidaysSettingsComponent";

jest.mock("@/components/modules/archive/useArchiveImpact", () => ({
  useArchiveImpact: () => ({ data: undefined, isLoading: false, isError: false }),
  useRestoreImpact: () => ({ data: undefined, isLoading: false, isError: false }),
}));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/components/modals/ChoosePublicHolidayTemplateModal", () => ({
  ChoosePublicHolidayTemplateModal: () => null,
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding", () => ({
  HolidayCalendarBindingSection: () => null,
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/useCanDeletePublicHolidayCalendars", () => ({
  useCanDeletePublicHolidayCalendars: () => true,
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/usePublicHolidayCalendarDeleteImpact", () => ({
  usePublicHolidayCalendarDeleteImpact: () => ({ data: undefined, isLoading: false, isError: false }),
}));
// Real mutations over a refusal: the error lives in the mutation until something resets it.
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/useCalendarStatusMutations", () => {
  const { useMutation } = jest.requireActual("@tanstack/react-query");
  const useRefused = () => useMutation({ mutationFn: () => Promise.reject(new Error("People still use it.")) });
  return {
    useArchivePublicHolidayCalendar: useRefused,
    useRestorePublicHolidayCalendar: useRefused,
    useDeletePublicHolidayCalendar: useRefused,
    useActivatePublicHolidayCalendar: useRefused,
    useDeactivatePublicHolidayCalendar: useRefused,
  };
});
jest.mock("@/components/modules/settings/modules/time/publicHolidays/hooks/useDuplicatePublicHolidayCalendar", () => ({
  useDuplicatePublicHolidayCalendar: () => ({ mutate: jest.fn(), reset: jest.fn(), isPending: false, isError: false }),
}));

const calendar = (id: string, name: string) =>
  partialMock<PublicHolidayCalendar>({ id, name, status: PublicHolidayCalendarStatus.Active, archivedAt: null, holidayCount: 3, years: [2026] });

it.each(["Archive", "Deactivate", "Delete"])("opens %s of a second calendar without the first one's refusal", async (action) => {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PublicHolidaysSettingsComponent calendars={[calendar("c1", "Germany"), calendar("c2", "Poland")]} isLoading={false} />
    </QueryClientProvider>,
  );
  const ask = async (name: string) => {
    const row = screen.getByRole("link", { name }).closest("tr") as HTMLElement;
    await user.click(within(row).getByRole("button", { name: "Calendar actions" }));
    await user.click(screen.getByRole("menuitem", { name: action }));
    return screen.findByRole("alertdialog");
  };

  const first = await ask("Germany");
  await user.click(within(first).getByRole("button", { name: action }));
  expect(await within(first).findByText("People still use it.")).toBeInTheDocument();
  await user.click(within(first).getByRole("button", { name: "Cancel" }));

  expect(within(await ask("Poland")).queryByText("People still use it.")).not.toBeInTheDocument();
});
