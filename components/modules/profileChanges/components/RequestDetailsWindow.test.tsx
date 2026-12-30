import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { DetailsChoice } from "@/models/profileChanges";
import { requestDetailsAction } from "../actions";
import { RequestDetailsWindow } from "./RequestDetailsWindow";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("../actions", () => ({ requestDetailsAction: jest.fn() }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-25" }));
let mockChoices: DetailsChoice[] = [];
jest.mock("../hooks", () => ({
  useDetailsChoices: (_ids: string[], enabled: boolean) => ({ data: enabled ? { choices: mockChoices, people: 1 } : undefined }),
  useInvalidateProfileChanges: () => jest.fn(),
}));

const PHONE = { fields: ["attr:phone"], label: "Mobile phone", section: "Contacts", emptyFor: 4 };
const BANK = { fields: ["attr:iban", "attr:holder"], label: "Bank details", section: "Bank details", emptyFor: 1 };
const send = () => fireEvent.click(screen.getByRole("button", { name: "Send request" }));

beforeEach(() => {
  jest.clearAllMocks();
  mockChoices = [PHONE, BANK];
});

it("holds one person's request behind Undo, the bank details as all of their fields", async () => {
  mockChoices = [{ ...PHONE, emptyFor: 1 }, BANK];
  const close = jest.fn();
  jest.mocked(holdWithUndo).mockResolvedValue(true);
  render(<RequestDetailsWindow userIds={["u1"]} person={{ name: "Peter Clark", firstName: "Peter" }} onCloseAction={close} />);
  send();
  await waitFor(() => expect(close).toHaveBeenCalled());
  expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({
    kind: "PROFILE_DETAILS_REQUEST",
    targetId: "u1",
    payload: expect.objectContaining({ userIds: ["u1"], fields: ["attr:phone", "attr:iban", "attr:holder"], dueDate: null }),
  }));
  expect(requestDetailsAction).not.toHaveBeenCalled();
});

it("ticks for several people what most of them have empty, and then says who was not asked", async () => {
  jest.mocked(requestDetailsAction).mockResolvedValue({
    status: ActionStatus.SUCCESS,
    data: { asked: ["u1", "u2", "u3"], skipped: [{ userId: "u4", reason: "NO_ACCOUNT" }] },
  });
  render(<RequestDetailsWindow userIds={["u1", "u2", "u3", "u4"]} onCloseAction={jest.fn()} />);
  expect(screen.getByRole("checkbox", { name: /Mobile phone/ })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: /Bank details/ })).not.toBeChecked();
  send();
  expect(await screen.findByText("Asked 3 people.")).toBeInTheDocument();
  expect(screen.getByText("Can’t log in · 1")).toBeInTheDocument();
  expect(requestDetailsAction).toHaveBeenCalledWith(expect.objectContaining({ fields: ["attr:phone"] }));
});

it("asks for at least one detail", () => {
  render(<RequestDetailsWindow userIds={["u1", "u2", "u3", "u4"]} onCloseAction={jest.fn()} />);
  fireEvent.click(screen.getByRole("checkbox", { name: /Mobile phone/ }));
  send();
  expect(screen.getByText("Pick at least one detail")).toBeInTheDocument();
  expect(requestDetailsAction).not.toHaveBeenCalled();
});
