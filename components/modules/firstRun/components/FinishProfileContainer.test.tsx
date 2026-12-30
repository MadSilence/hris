import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";

import { ActionStatus } from "@/components/models/ActionStatus";
import type { Attribute } from "@/models/attribute/Attribute";
import { AttributeType } from "@/models/attribute/AttributeType";
import { partialMock } from "@/test/types";
import { FinishProfileContainer } from "./FinishProfileContainer";

const updateUserAction = jest.fn();
const back = jest.fn();
const push = jest.fn();

jest.mock("sonner", () => ({ toast: { error: jest.fn() } }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ back, push }) }));

jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction", () => ({
  updateUserAction: (...args: unknown[]) => updateUserAction(...args),
}));

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "user-1" }),
}));

const attribute = (id: string, name: string) =>
  partialMock<Attribute>({ id, name, type: AttributeType.TEXT, isSystem: false, isUnique: false });

jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => ({
    data: [{ attributes: [attribute("nick", "Preferred name"), attribute("phone", "Phone"), attribute("salary", "Salary")] }],
    isLoading: false,
  }),
}));

// Preferred name and Phone are theirs to edit; Phone is filled already. Salary is not theirs.
const welcomeData = {
  fields: [{ id: "attr:nick" }, { id: "attr:phone" }],
  values: { "attr:phone": "+370 600 00000" } as Record<string, unknown>,
  firstName: "Jonas",
  lastName: "Berg",
  avatarUrl: null,
  completed: true,
};
let mockWelcome = welcomeData;

jest.mock("@/components/modules/firstRun/hooks", () => ({
  WELCOME_QK: ["WELCOME"],
  useWelcome: () => ({ data: mockWelcome, error: null }),
}));

jest.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: jest.fn() }) }));

const show = () => render(<FinishProfileContainer company={{ name: "Acme", logoUrl: null }} />);

beforeEach(() => {
  mockWelcome = welcomeData;
  updateUserAction.mockReset();
  back.mockReset();
  push.mockReset();
  (toast.error as jest.Mock).mockReset();
});

/** profile-finish, read through the real catalogue. */
describe("FinishProfileContainer", () => {
  it("asks only for the blank fields the person may edit, with no stepper", async () => {
    show();

    expect(await screen.findByRole("heading", { name: "Finish your profile" })).toBeInTheDocument();
    expect(screen.getByText("Fill in what’s missing. All of it can wait.")).toBeInTheDocument();
    expect(screen.getByText("Preferred name")).toBeInTheDocument();
    expect(screen.queryByText("Phone")).not.toBeInTheDocument();
    expect(screen.queryByText("Salary")).not.toBeInTheDocument();
    expect(screen.queryByText(/Step \d of/)).not.toBeInTheDocument();
  });

  it("gives a row's label a share of the narrow column, not the profile page's fixed width", async () => {
    show();

    const row = (await screen.findByText("Preferred name")).closest(".grid");
    expect(row).not.toBeNull();
    expect(row?.className).not.toContain("minmax(14rem");
  });

  it("with nothing to finish goes back instead of showing an empty form", async () => {
    mockWelcome = { ...welcomeData, values: { "attr:nick": "Jo", "attr:phone": "+370 600 00000" } };
    show();

    await waitFor(() => expect(back.mock.calls.length + push.mock.calls.length).toBe(1));
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });

  it("Not now goes back without saving", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Not now" }));

    expect(updateUserAction).not.toHaveBeenCalled();
    expect(back.mock.calls.length + push.mock.calls.length).toBe(1);
  });

  it("Save writes what was filled and goes back", async () => {
    updateUserAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
    show();
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Jo" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledWith({ userId: "user-1", attributes: { nick: "Jo" } }));
    await waitFor(() => expect(back.mock.calls.length + push.mock.calls.length).toBe(1));
  });

  it("an answer typed and taken back asks nothing of the server", async () => {
    show();
    const input = await screen.findByRole("textbox");
    fireEvent.change(input, { target: { value: "Jo" } });
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(updateUserAction).not.toHaveBeenCalled();
    await waitFor(() => expect(back.mock.calls.length + push.mock.calls.length).toBe(1));
  });

  it("a failed save keeps what was typed and offers Retry", async () => {
    updateUserAction.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "x" });
    show();
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Jo" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("x",
      expect.objectContaining({ action: expect.objectContaining({ label: "Retry" }) })));
    expect(screen.getByRole("textbox")).toHaveValue("Jo");
    expect(back).not.toHaveBeenCalled();
  });

  describe("with a field of each kind", () => {
    const type = async () => {
      mockWelcome = { ...welcomeData, fields: [{ id: "sys:preferred_name" }, { id: "attr:phone" }], values: {} };
      show();
      const [name, phone] = await screen.findAllByRole("textbox");
      fireEvent.change(name, { target: { value: "Jo" } });
      fireEvent.change(phone, { target: { value: "+370 600 00000" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(updateUserAction).toHaveBeenCalledTimes(1));
      return { name, phone };
    };

    it("sends them in one request", async () => {
      updateUserAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
      await type();
      expect(updateUserAction).toHaveBeenCalledWith({ userId: "user-1", preferredName: "Jo", attributes: { phone: "+370 600 00000" } });
    });

    it.each([["preferredName", "name"], ["attributes.phone", "phone"]] as const)(
      "keeps everything typed when %s is refused, and says why at the field until it is changed", async (key, field) => {
        updateUserAction.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No", fieldErrors: { [key]: "Not this one" } });
        const inputs = await type();

        const said = await screen.findByText("Not this one");
        expect(said.closest(".grid")).toBe(inputs[field].closest(".grid"));
        expect(inputs.name).toHaveValue("Jo");
        expect(inputs.phone).toHaveValue("+370 600 00000");
        expect(toast.error).not.toHaveBeenCalled();
        expect(back).not.toHaveBeenCalled();

        fireEvent.change(inputs[field], { target: { value: "Other" } });
        expect(screen.queryByText("Not this one")).not.toBeInTheDocument();
      });
  });
});
