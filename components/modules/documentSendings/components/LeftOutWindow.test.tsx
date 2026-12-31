import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { SendingFieldState, SendingPersonRow } from "@/api/modules/documentSendings/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { AttributeType } from "@/models/attribute/AttributeType";
import { partialMock } from "@/test/types";
import { retryPersonAction } from "../actions";
import { LeftOutWindow } from "./LeftOutWindow";

let mockRows: SendingPersonRow[] = [];
let mockFields: SendingFieldState[] = [];
const mockInvalidate = jest.fn();

jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useInvalidateSigning: () => mockInvalidate }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/ui/PersonAvatar", () => ({ PersonAvatar: () => null }));
jest.mock("@/components/modules/forms/send", () => jest.requireActual("@/components/modules/forms/send/sendDraft"));
jest.mock("../actions", () => ({ retryPersonAction: jest.fn() }));
jest.mock("../hooks", () => ({
  useSendingRecipients: () => ({ data: { pages: [{ rows: mockRows, total: mockRows.length }] }, fetchNextPage: jest.fn() }),
  useSendingFields: () => ({ data: mockFields }),
}));

const person = (id: string, name: string, code: string, params: string[]) =>
  partialMock<SendingPersonRow>({ id, state: "SKIPPED", person: { id, name, avatarUrl: null, jobTitle: null, team: null }, skip: { code, params } });
const field = (over: Partial<SendingFieldState>): SendingFieldState => ({
  key: "field:Phone", name: "Phone", state: "EMPTY", value: null, fill: "SAVES", type: AttributeType.TEXT, options: [], ...over,
});
const open = (mayManage = true) => render(<LeftOutWindow sending={{ id: "s", mayManage, status: "SENT", skipped: mockRows.length }} onClose={jest.fn()} />);
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  mockRows = [person("jack", "Jack Turner", "D00037", ["field:Phone", "field:Phone"])];
  mockFields = [field({}), field({ key: "startDate", name: null, state: "FILLED", value: "2026-01-01", fill: null })];
  jest.mocked(retryPersonAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
});

it("says why each person was left out, and offers to fill in only what is missing", () => {
  mockRows = [
    person("chloe", "Chloe Evans", "D00003", []),
    person("jack", "Jack Turner", "D00037", ["startDate", "startDate"]),
    person("oliver", "Oliver King", "D00037", ["email, field:Phone", "email", "field:Phone"]),
    person("mary", "Mary Johnson", "SEND_FAILED", []),
  ];
  open();
  expect(screen.getByRole("heading", { name: "4 people didn’t get it" })).toBeInTheDocument();
  const row = (name: string) => within(screen.getByText(name).closest("li")!);
  expect(row("Chloe Evans").getByText("You can’t manage these documents")).toBeInTheDocument();
  expect(row("Chloe Evans").queryByRole("button")).not.toBeInTheDocument();
  expect(row("Jack Turner").getByText("Start date is empty")).toBeInTheDocument();
  expect(row("Oliver King").getByText("Work email and Phone are empty")).toBeInTheDocument();
  expect(row("Mary Johnson").getByRole("button", { name: "Send again" })).toBeInTheDocument();
});

it("asks for the missing field, then saves and sends what was typed", async () => {
  open();
  press("Fill in for Jack Turner");
  expect(screen.getByText("It’s saved to Jack’s profile too")).toBeInTheDocument();
  expect(screen.queryByLabelText("Start date")).not.toBeInTheDocument();

  press("Save and send");
  expect(screen.getByText("Fill this in")).toBeInTheDocument();
  expect(retryPersonAction).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "+44 20 7946 0000" } });
  press("Save and send");
  await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Sent to Jack"));
  expect(retryPersonAction).toHaveBeenCalledWith({ id: "s", recipientId: "jack", values: { "field:Phone": "+44 20 7946 0000" } });
  expect(mockInvalidate).toHaveBeenCalled();
});

it("says a refused value under its own field and keeps what was typed", async () => {
  mockFields = [field({}), field({ key: "field:Badge", name: "Badge" })];
  jest.mocked(retryPersonAction).mockResolvedValue({
    status: ActionStatus.ERROR, code: "D00059", errorMessage: "That value doesn’t fit this field.", params: ["field:Badge"],
  });
  open();
  press("Fill in for Jack Turner");
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Badge"), { target: { value: "x" } });
  press("Save and send");
  await waitFor(() => expect(screen.getByLabelText("Badge")).toHaveAttribute("aria-invalid", "true"));
  expect(screen.getAllByText("That value doesn’t fit this field.")).toHaveLength(1);
  expect(screen.getByLabelText("Phone")).not.toHaveAttribute("aria-invalid", "true");
  expect(screen.getByLabelText("Badge")).toHaveValue("x");
});

it("sends the reader to the profile for what cannot be typed here", () => {
  mockFields = [field({ key: "email", name: null, fill: "ELSEWHERE" })];
  open();
  press("Fill in for Jack Turner");
  expect(screen.getByText("Fill in Work email in their profile first")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open profile" })).toHaveAttribute("href", "/organization/people/jack/personal");
  expect(screen.queryByRole("button", { name: "Save and send" })).not.toBeInTheDocument();
});

it("a reader who may not manage the sending reads the reasons only", () => {
  open(false);
  expect(screen.getByText("Phone is empty")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Fill in/ })).not.toBeInTheDocument();
});
