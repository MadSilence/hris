import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { EmailLine, PersonEmails } from "@/models/email";
import { EmailsSentDialog } from "./EmailsSentDialog";

const unblock = jest.fn();
jest.mock("@/components/modules/email/actions", () => ({ unblockEmailAddressAction: (...args: unknown[]) => unblock(...args) }));
const refetch = jest.fn();
const invalidate = jest.fn();
let query: { data?: PersonEmails; isError: boolean; error: Error | null };
jest.mock("../ManageAccountDialog/useManageAccount", () => ({
  usePersonEmails: () => ({ ...query, refetch }),
  useInvalidateManageAccount: () => invalidate,
}));
const showSuccess = jest.fn();
const showActionError = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({
  showSuccess: (...args: unknown[]) => showSuccess(...args),
  showActionError: (...args: unknown[]) => showActionError(...args),
}));

const line = (over: Partial<EmailLine>): EmailLine => ({
  id: "e1", kind: "NOTIFICATION", templateKey: "notification", subject: "Bob asks for time off", status: "DELIVERED",
  createdAt: "2026-05-04T08:00:00Z", sentAt: "2026-05-04T08:00:00Z", lastError: null, ...over,
});
const answers = (over: Partial<PersonEmails> = {}) => {
  query = { data: { address: "ada@example.test", suppression: null, emails: [], ...over }, isError: false, error: null };
};
const open = () =>
  render(<EmailsSentDialog open onCloseAction={jest.fn()} userId="u1" fullName="Ada Lovelace" firstName="Ada" email="old@example.test" />);

describe("EmailsSentDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    answers();
  });

  it("says of each email what it was, how it went and when", () => {
    answers({
      emails: [
        line({ id: "e1", sentAt: new Date().toISOString() }),
        line({ id: "e2", kind: "DIGEST", subject: "Your day", status: "NOT_NEEDED", sentAt: null }),
        line({ id: "e3", subject: "Sign the contract", status: "BOUNCED" }),
      ],
    });
    open();
    expect(screen.getByRole("dialog", { name: "Emails sent to Ada Lovelace" })).toHaveTextContent("ada@example.test");
    const [first, second, third] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent("Bob asks for time off");
    expect(within(first).getByText("Right away")).toBeInTheDocument();
    expect(within(first).getByText("Delivered")).toBeInTheDocument();
    expect(first).toHaveTextContent("Today, ");
    expect(within(second).getByText("Daily email")).toBeInTheDocument();
    expect(within(second).getByText("Not needed")).toBeInTheDocument();
    expect(second).toHaveTextContent("4 May");
    expect(within(third).getByText("Bounced")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Unblock" })).not.toBeInTheDocument();
  });

  it("says when nothing was sent yet", () => {
    open();
    expect(screen.getByText("No emails yet")).toBeInTheDocument();
    expect(screen.getByText("Emails noddo sends to Ada will show up here")).toBeInTheDocument();
  });

  it("opens an address that bounced, and says so", async () => {
    answers({ suppression: { reason: "HARD_BOUNCE", since: "2026-05-04T08:00:00Z" } });
    unblock.mockResolvedValue({ status: ActionStatus.SUCCESS });
    open();
    expect(screen.getByText(/^Emails to this address bounced on /)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unblock" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Address unblocked"));
    expect(unblock).toHaveBeenCalledWith("u1");
    expect(invalidate).toHaveBeenCalledWith("u1");
  });

  it("keeps the block and says why when unblocking fails", async () => {
    answers({ suppression: { reason: "COMPLAINT", since: "2026-05-04T08:00:00Z" } });
    const failed = { status: ActionStatus.ERROR };
    unblock.mockResolvedValue(failed);
    open();
    expect(screen.getByText(/was marked as spam on /)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unblock" }));
    await waitFor(() => expect(showActionError).toHaveBeenCalledWith(failed));
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("offers another try when the list could not be read", () => {
    query = { isError: true, error: new Error("down"), data: undefined };
    open();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(refetch).toHaveBeenCalled();
  });
});
