import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { LegalEntity } from "@/models/legalEntity";
import LegalEntityDetailsContainer from "./LegalEntityDetailsContainer";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

const entity: LegalEntity = {
  id: "uab", name: "Acme UAB", isSystem: false, archived: false, version: 2,
  registrationNumber: "305123456", taxId: "LT1000", registeredOn: "2019-03-12",
  defaultSignerUserId: "anna", defaultSigner: { id: "anna", firstName: "Anna", lastName: "Schmidt" },
  defaultTemplateId: "off", defaultTemplateName: "Old contract",
};
const sending = { mutate: jest.fn(), isPending: false, reset: jest.fn() };
const mutateAsync = jest.fn(async (_: unknown) => ({ status: ActionStatus.SUCCESS }));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity", () => ({ useLegalEntity: () => ({ data: [entity] }) }));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useUpdateLegalEntityAction", () => ({
  useUpdateLegalEntityAction: () => ({ ...sending, mutateAsync }),
}));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useArchiveLegalEntityAction", () => ({
  useArchiveLegalEntityAction: () => sending,
  useRestoreLegalEntityAction: () => sending,
}));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useDeleteLegalEntityAction", () => ({ useDeleteLegalEntityAction: () => sending }));
jest.mock("@/components/modules/signing/hooks/useDocumentsSection", () => ({
  useDocumentTemplates: () => ({
    data: [{ id: "new", name: "Employment contract", isActive: true }, { id: "gone", name: "Retired", isActive: false }],
  }),
}));
jest.mock("@/components/modules/settings/modules/places/PlacePage", () => ({
  PlacePage: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ id, value }: { id: string; value: { id: string } | null }) => <button id={id} type="button">{value?.id}</button>,
}));
let mayEdit = true;
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => action === "VIEW" || mayEdit,
}));

describe("Settings › a legal entity", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mayEdit = true;
  });

  it("offers active templates and the one already chosen, and saves them with the rest", async () => {
    render(<LegalEntityDetailsContainer legalEntityId="uab" />);
    fireEvent.focus(screen.getByLabelText("Default template"));
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Employment contract", "Old contract"]);
    fireEvent.click(screen.getByRole("option", { name: "Employment contract" }));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "uab", registeredOn: "2019-03-12", defaultSignerUserId: "anna", defaultTemplateId: "new", version: 2,
      }),
    );
  });

  it("gives a reader values, a missing one said as not added", () => {
    mayEdit = false;
    render(<LegalEntityDetailsContainer legalEntityId="uab" />);
    expect(screen.getByText("Anna Schmidt")).toBeInTheDocument();
    expect(screen.getByText("Old contract")).toBeInTheDocument();
    expect(screen.getByText("Not added")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });
});
