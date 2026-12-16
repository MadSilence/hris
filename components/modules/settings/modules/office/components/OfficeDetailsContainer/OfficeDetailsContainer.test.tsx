import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OfficeDetailsContainer from "./OfficeDetailsContainer";
import { ActionStatus } from "@/components/models/ActionStatus";
import { partialMock } from "@/test/types";
import type { Office } from "@/models/office";

const office = partialMock<Office>({
  id: "office-1",
  name: "London Office",
  email: "london@example.com",
  archived: false,
  isRemote: false,
  isSystem: false,
  version: 3,
});

const refused = {
  status: ActionStatus.ERROR,
  errorMessage: "Some of the details are not valid. Check the highlighted fields.",
  code: "V00001",
  fieldErrors: { email: "must be a well-formed email address" },
};

const action = (data: unknown = undefined) => ({
  data,
  error: null,
  isPending: false,
  mutate: jest.fn(),
  mutateAsync: jest.fn().mockResolvedValue(data),
  reset: jest.fn(),
});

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
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ data: [office], isLoading: false, error: null }),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useUpdateOfficeAction", () => ({
  useUpdateOfficeAction: () => action(refused),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useDeleteOfficeAction", () => ({
  useDeleteOfficeAction: () => action(),
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction", () => ({
  useArchiveOfficeAction: () => action(),
  useRestoreOfficeAction: () => action(),
}));
jest.mock("@/components/modules/settings/shared/DetachedPeopleNotice", () => ({
  useDetachedPeopleImpact: () => ({ data: undefined, isLoading: false, isError: false }),
}));
jest.mock("@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding", () => ({
  HolidayCalendarBindingSection: () => null,
}));
jest.mock(
  "@/components/modules/settings/modules/office/components/OfficeAssignedUsersTab/OfficeAssignedUsersTab",
  () => ({ __esModule: true, default: () => null }),
);
jest.mock("@/components/modules/settings/modules/office/components/modals/DeleteOfficeModal", () => ({
  DeleteOfficeModal: () => null,
}));
jest.mock("@/components/modules/settings/modules/office/components/modals/ArchiveOfficeModal", () => ({
  ArchiveOfficeModal: () => null,
}));
jest.mock("@/components/modules/settings/shared/ExportDataModal", () => ({
  ExportDataModal: () => null,
  triggerExportDownload: jest.fn(),
}));
jest.mock("@/components/ui/ConfirmCancelModal", () => ({ ConfirmCancelModal: () => null }));

describe("OfficeDetailsContainer", () => {
  it("puts a refused field's message under that field, not only at the top", async () => {
    render(<OfficeDetailsContainer officeId="office-1" />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));

    expect(screen.getByText(refused.errorMessage)).toBeInTheDocument();
    expect(screen.getByText("must be a well-formed email address")).toBeInTheDocument();
    expect(screen.getByDisplayValue("london@example.com")).toHaveAttribute("aria-invalid", "true");
  });
});
