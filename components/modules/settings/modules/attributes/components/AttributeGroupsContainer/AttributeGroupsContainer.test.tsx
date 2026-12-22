import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionStatus } from "@/components/models/ActionStatus";
import { deleteAttributeAction } from "@/components/modules/settings/modules/attributes/actions/Attribute/deleteAttributeAction";
import { deleteAttributeGroupAction } from "@/components/modules/settings/modules/attributes/actions/AttributeGroup/deleteAttributeGroupAction";
import AttributeGroupsContainer from "./AttributeGroupsContainer";

const mockAttribute = { id: "a1", name: "T-shirt size", groupId: "g1", sortOrder: 1 };
const mockGroup = { id: "g1", name: "Extras", sortOrder: 1, isSystem: false, attributes: [mockAttribute] };

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => Promise.resolve([mockGroup]) } }),
}));
jest.mock("@/components/modules/settings/modules/attributes/hooks/useDeleteImpact", () => ({
  useAttributeDeleteImpact: () => ({ data: undefined, isLoading: false, error: undefined }),
  useGroupDeleteImpact: () => ({ data: undefined, isLoading: false, error: undefined }),
}));
jest.mock("@/components/modules/settings/modules/attributes/actions/Attribute/deleteAttributeAction", () => ({
  deleteAttributeAction: jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/attributes/actions/AttributeGroup/deleteAttributeGroupAction", () => ({
  deleteAttributeGroupAction: jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/attributes/components/AttributeGroupsComponent", () => ({
  AttributeGroupsComponent: (props: Record<string, (item: unknown) => void>) => (
    <>
      <button type="button" onClick={() => props.onDeleteAttribute(mockAttribute)}>ask attribute</button>
      <button type="button" onClick={() => props.onDeleteGroup(mockGroup)}>ask group</button>
    </>
  ),
}));

const refusal = { status: ActionStatus.ERROR, errorMessage: "It is still in use." };

describe("AttributeGroupsContainer", () => {
  it.each(["attribute", "group"])("keeps the delete dialog of the %s open with the reason when it is refused", async (kind) => {
    (deleteAttributeAction as jest.Mock).mockResolvedValue(refusal);
    (deleteAttributeGroupAction as jest.Mock).mockResolvedValue(refusal);
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AttributeGroupsContainer />
      </QueryClientProvider>,
    );

    await user.click(await screen.findByRole("button", { name: `ask ${kind}` }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: /^delete/i }));

    expect(await within(screen.getByRole("alertdialog")).findByText("It is still in use.")).toBeInTheDocument();
  });
});
