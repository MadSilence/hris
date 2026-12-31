import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { EnvelopeDTO, FillIn, SigningParty } from "@/api/modules/signing/dto";
import type { PdfMark } from "@/components/ui/PdfViewer";
import { internalApiClient } from "@/components/clients/apiClient";
import { partialMock } from "@/test/types";
import * as actions from "../actions";
import { SigningScreen } from "./SigningScreen";

let mockPhone = false;
let mockMarks: PdfMark[] = [];

jest.mock("next/font/google", () => ({ Marck_Script: () => ({ className: "marck" }) }));
jest.mock("@/components/desact/use-mobile", () => ({ useIsMobile: () => mockPhone }));
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { fetch: jest.fn(), post: jest.fn() } }));
jest.mock("@/components/ui/PdfViewer", () => ({
  PdfViewer: ({ marks }: { marks: PdfMark[] }) => {
    mockMarks = marks;
    return null;
  },
}));
jest.mock("../actions", () => ({
  sendSigningCodeAction: jest.fn(),
  checkSigningCodeAction: jest.fn(),
  checkFillInsAction: jest.fn(),
  signAction: jest.fn(),
  declineSigningAction: jest.fn(),
  drawingLinkAction: jest.fn(),
}));

const EMAIL: FillIn = { id: "e", name: "Email", kind: "EMAIL", profileField: null, value: "john@carter.test", source: "EMAIL" };
const PHONE: FillIn = { id: "p", name: "Phone", kind: "PHONE", profileField: null, value: null, source: null };
const BANK: FillIn = { id: "b", name: "Bank account", kind: "TEXT", profileField: null, value: null, source: null };
const fromProfile = (one: FillIn, value: string): FillIn => ({ ...one, value, source: "PROFILE" });

const MEMBER: SigningParty = { kind: "member", envelopeId: "env" };
const GUEST: SigningParty = { kind: "guest", token: "guest-token" };
const JOINER: SigningParty = { kind: "joiner", token: "joiner-token", taskId: "task" };

const open = (party: SigningParty, fillIns: FillIn[], before: EnvelopeDTO["signers"] = []) =>
  render(
    <SigningScreen
      party={party}
      envelope={partialMock<EnvelopeDTO>({
        id: "env", title: "Consulting agreement", status: "SENT", expiresAt: "2026-12-17T10:00:00Z",
        signers: [...before, partialMock<EnvelopeDTO["signers"][number]>({
          id: "you", order: 1, name: "John Carter", email: "john@carter.test", isGuest: party.kind === "guest", status: "PENDING", fillIns,
        })],
      })}
      youSignerId="you"
      senderName="Emma Brown"
      backHref={party.kind === "guest" ? null : "/back"}
      backLabel="Back to your tasks"
      brand={party.kind === "member" ? null : { companyName: "Acme" }}
    />,
  );

const mark = (id: string) => mockMarks.find((one) => one.id === id);
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeAll(() => {
  Object.defineProperty(URL, "createObjectURL", { value: () => "blob:doc", configurable: true });
  Object.defineProperty(URL, "revokeObjectURL", { value: () => undefined, configurable: true });
});

beforeEach(() => {
  mockPhone = false;
  mockMarks = [];
  jest.mocked(internalApiClient.fetch).mockResolvedValue(partialMock<Response>({ ok: true, blob: async () => new Blob(["%PDF-"]) }));
  for (const action of [actions.sendSigningCodeAction, actions.checkSigningCodeAction, actions.signAction]) {
    (action as jest.Mock).mockResolvedValue({ status: "SUCCESS" });
  }
  jest.mocked(actions.checkFillInsAction).mockResolvedValue({ status: "SUCCESS", data: [{ ...PHONE, value: "+44 20 7946 0123", source: "TYPED" }] } as never);
});

it.each([["a person in the company", MEMBER], ["a guest", GUEST], ["a new joiner", JOINER]])(
  "%s types the details before Sign, and they go with the signature",
  async (_who, party) => {
    open(party, [PHONE]);
    expect(screen.queryByRole("button", { name: "Sign" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Decline" })).not.toBeInTheDocument();

    type("Phone", " +44 20 7946 0123 ");
    press("Continue");
    await screen.findByRole("button", { name: "Sign" });
    expect(actions.checkFillInsAction).toHaveBeenCalledWith(party, { p: "+44 20 7946 0123" });
    expect(screen.getByText("+44 20 7946 0123")).toBeInTheDocument();

    press("Sign");
    await screen.findByText("Check your email");
    fireEvent.change(screen.getByLabelText("Digit 1"), { target: { value: "482913" } });
    await screen.findByText("Code confirmed");
    press("Sign");
    await waitFor(() =>
      expect(actions.signAction).toHaveBeenCalledWith(party, expect.objectContaining({ values: { p: "+44 20 7946 0123" } })),
    );
  },
);

it("says what is empty or wrong under its own field, and marks the place", async () => {
  open(GUEST, [EMAIL, PHONE, BANK]);
  await waitFor(() => expect(mark("p")).toMatchObject({ tone: "empty", text: "Phone" }));
  expect(mark("e")).toMatchObject({ tone: "filled", text: "john@carter.test" });
  expect(screen.getByLabelText("Email")).toHaveAttribute("readonly");

  type("Phone", "12");
  press("Continue");
  expect(await screen.findByText("Enter your phone number")).toBeInTheDocument();
  expect(screen.getByLabelText("Phone")).toHaveAccessibleDescription("Enter your phone number");
  expect(screen.getByLabelText("Bank account")).toHaveAccessibleDescription("Enter your bank account");
  expect(mark("p")).toMatchObject({ tone: "wrong", text: "Phone" });
  expect(actions.checkFillInsAction).not.toHaveBeenCalled();

  type("Phone", "+44 20 7946 0123");
  expect(screen.queryByText("Enter your phone number")).not.toBeInTheDocument();
  expect(mark("p")).toMatchObject({ tone: "filled", text: "+44 20 7946 0123" });
});

it("puts the server's refusal under the field it names", async () => {
  jest.mocked(actions.checkFillInsAction).mockResolvedValue({
    status: "ERROR", code: "D00060", errorMessage: "no", fillInProblems: [{ id: "b", problem: "INVALID" }],
  } as never);
  open(GUEST, [PHONE, BANK]);
  type("Phone", "+44 20 7946 0123");
  type("Bank account", "???");
  press("Continue");
  await waitFor(() => expect(screen.getByLabelText("Bank account")).toHaveAccessibleDescription("Enter your bank account"));
  expect(screen.getByLabelText("Phone")).not.toHaveAccessibleDescription();
});

it("Change goes back with what was typed", async () => {
  open(GUEST, [PHONE]);
  type("Phone", "+44 20 7946 0123");
  press("Continue");
  fireEvent.click(await screen.findByRole("button", { name: "Change" }));
  expect(screen.getByLabelText("Phone")).toHaveValue("+44 20 7946 0123");
});

it("asks nothing of somebody whose profile holds it all, and shows what it took", async () => {
  open(MEMBER, [fromProfile(PHONE, "+44 7700 900123")]);
  const card = screen.getByText("From your profile").parentElement as HTMLElement;
  expect(within(card).getByText("+44 7700 900123")).toBeInTheDocument();
  expect(within(card).getByText(/Update your profile/)).toBeInTheDocument();
  expect(screen.queryByText("Your details")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign" })).toBeInTheDocument();
  await waitFor(() => expect(mark("p")).toMatchObject({ tone: "plain", text: "+44 7700 900123" }));
});

it("shows what the signers before typed, and leaves out what nobody has given yet", async () => {
  const typed = (id: string, value: string | null): FillIn => ({ id, name: "Bank account", kind: "TEXT", profileField: null, value, source: value ? "TYPED" : null });
  open(MEMBER, [], [
    partialMock<EnvelopeDTO["signers"][number]>({ id: "first", name: "Ann Lee", status: "SIGNED", fillIns: [typed("bank", "DE89")] }),
    partialMock<EnvelopeDTO["signers"][number]>({ id: "later", name: "Bo Park", status: "WAITING", fillIns: [typed("other", null)] }),
  ]);
  await waitFor(() => expect(mark("bank")).toMatchObject({ text: "DE89", tone: "plain" }));
  expect(mark("other")).toBeUndefined();
});

it("asks only for what the profile does not hold", () => {
  open(MEMBER, [fromProfile(PHONE, "+44 7700 900123"), BANK]);
  expect(screen.getByLabelText("Bank account")).toBeInTheDocument();
  expect(screen.queryByLabelText("Phone")).not.toBeInTheDocument();
});

it("on a phone shows the document first, the details on their own screen, then the document again", async () => {
  mockPhone = true;
  open(GUEST, [PHONE]);
  expect(screen.getByRole("button", { name: "Decline" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Phone")).not.toBeInTheDocument();
  press("Continue");
  type("Phone", "+44 20 7946 0123");
  press("Continue");
  expect(await screen.findByRole("button", { name: "Sign" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Phone")).not.toBeInTheDocument();
});
