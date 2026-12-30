import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { AttributeType } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";
import { FinishProfileWindow } from "./FinishProfileWindow";

let mockUser: User | undefined;
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: mockUser, error: null }) }));
jest.mock("@/components/modules/organization/hooks/useUserFields/useUserFields", () => ({ useUserFields: () => mockFields }));
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({ useAttributeGroups: () => mockGroups }));
jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction");
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({ useRefreshPerson: () => jest.fn() }));
jest.mock("@/components/modules/profileChanges/hooks", () => ({
  useFieldNames: jest.requireActual("@/components/modules/profileChanges/hooks/useFieldNames").useFieldNames,
  useInvalidateProfileChanges: () => jest.fn(),
  useAnswerProfileChanges: () => ({}),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
const mockFields = { data: [], error: null };
const mockGroups = {
  error: null,
  data: [{ attributes: [partialMock<Attribute>({ id: "a1", name: "Personal email", type: AttributeType.TEXT, sortOrder: 0, options: [] })] }],
};
const asked = [{ field: "attr:a1", label: "Personal email", sectionLabel: "Personal", sectionKey: "PERSONAL", filled: false, asks: false }];

it("opens before the record is there, then takes what is typed and saves only that", async () => {
  jest.mocked(updateUserAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
  mockUser = undefined;
  const close = jest.fn();
  const { rerender } = render(<FinishProfileWindow userId="me" fields={asked} onCloseAction={close} />);
  const dialog = screen.getByRole("dialog", { name: "Finish your profile" });
  expect(within(dialog).getByText("Fill in what’s missing. All of it can wait")).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: "Save" })).toBeDisabled();

  mockUser = partialMock<User>({ id: "me", version: 2, custom: {}, fieldAccess: { "attr:a1": "EDIT" } });
  rerender(<FinishProfileWindow userId="me" fields={asked} onCloseAction={close} />);
  fireEvent.change(await within(dialog).findByRole("textbox"), { target: { value: "me@example.test" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

  await waitFor(() => expect(close).toHaveBeenCalled());
  expect(updateUserAction).toHaveBeenCalledWith({ userId: "me", version: 2, attributes: { a1: "me@example.test" } });
});
