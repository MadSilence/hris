import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { PersonDelegateDTO } from "@/api/modules/delegations/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { chooseDelegateForPersonAction } from "@/components/modules/delegations/actions";
import { personDelegateQK } from "@/components/modules/delegations/hooks";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { PersonDelegateDialog } from "./PersonDelegateDialog";

jest.mock("@/components/modules/delegations/actions", () => ({ chooseDelegateForPersonAction: jest.fn() }));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => new Promise(() => undefined) } }),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ value, onChange, placeholder }: {
    value: PickedUser | null; onChange: (u: PickedUser | null) => void; placeholder?: string;
  }) => (
    <div>
      <output>{value ? `${value.firstName} ${value.lastName}` : placeholder}</output>
      <button type="button" onClick={() => onChange({ id: "dana", firstName: "Dana", lastName: "Deputy" })}>pick</button>
      <button type="button" onClick={() => onChange(null)}>clear</button>
    </div>
  ),
}));

const choose = jest.mocked(chooseDelegateForPersonAction);
const stored: PersonDelegateDTO = {
  delegate: { id: "carl", name: "Carl Chief" }, delegateLeft: null, lineManagerId: "carl", delegatesOnLeave: true,
};

const show = (data: PersonDelegateDTO = stored) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(personDelegateQK("anna"), data);
  const onClose = jest.fn();
  render(
    <QueryClientProvider client={client}>
      <PersonDelegateDialog open userId="anna" firstName="Anna" onCloseAction={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
};

describe("PersonDelegateDialog", () => {
  beforeEach(() => choose.mockReset());

  it("saves the picked person for the one whose profile it is", async () => {
    choose.mockResolvedValue({ status: ActionStatus.SUCCESS, data: stored });
    const onClose = show();
    await userEvent.click(screen.getByText("pick"));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(choose).toHaveBeenCalledWith("anna", "dana");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("goes back to the line manager when cleared, and writes nothing when untouched", async () => {
    choose.mockResolvedValue({ status: ActionStatus.SUCCESS, data: stored });
    show();
    await userEvent.click(screen.getByText("clear"));
    expect(screen.getByText("Line manager")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(choose).toHaveBeenCalledWith("anna", null);

    choose.mockClear();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(choose).not.toHaveBeenCalled();
  });

  it("stays open with the reason when refused", async () => {
    choose.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not allowed" });
    const onClose = show();
    await userEvent.click(screen.getByText("pick"));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Not allowed")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says when the person switched delegating off", () => {
    show({ ...stored, delegatesOnLeave: false });
    expect(screen.getByText(/Anna has switched off delegating approvals/)).toBeInTheDocument();
  });
});
