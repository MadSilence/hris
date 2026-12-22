import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionStatus } from "@/components/models/ActionStatus";
import { deleteOfficeAction } from "@/components/modules/settings/modules/office/actions/deleteOfficeAction";
import OfficeDetailsContainer from "./OfficeDetailsContainer";

const mockRecord = { id: "x1", name: "London", archived: true, isSystem: false, version: 3 };

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/utils/useUrlState", () => ({
  useUrlState: () => ({ params: new URLSearchParams(), setParams: jest.fn() }),
}));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
jest.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => new Promise(() => {}) } }),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ data: [mockRecord], isLoading: false, error: null }),
  useInvalidateOfficeQuery: () => jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/office/actions/deleteOfficeAction", () => ({ deleteOfficeAction: jest.fn() }));
jest.mock("@/components/modules/settings/shared/DetachedPeopleNotice", () => ({
  useDetachedPeopleImpact: () => ({ data: undefined, isLoading: false, isError: false }),
  DetachedPeopleNotice: () => null,
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding", () => ({
  HolidayCalendarBindingSection: () => null,
}));
jest.mock(
  "@/components/modules/settings/modules/office/components/OfficeAssignedUsersTab/OfficeAssignedUsersTab",
  () => ({ __esModule: true, default: () => null }),
);

it("keeps the delete dialog open with the reason when the office may not be deleted", async () => {
  (deleteOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "It is still in use." });
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OfficeDetailsContainer officeId="x1" />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("button", { name: "Delete" }));
  await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));

  const dialog = await screen.findByRole("alertdialog");
  expect(await within(dialog).findByText("It is still in use.")).toBeInTheDocument();
});
