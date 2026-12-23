import { fireEvent, render, screen } from "@testing-library/react";
import { TaskKindConfigFields } from "./TaskKindConfigFields";
import { TooltipProvider } from "@/components/desact/tooltip";
import { useDocumentCategories } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories";

jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => ({
    data: [{
      attributes: [
        { id: "phone", name: "Phone", type: "PHONE" },
        { id: "home", name: "Home address", type: "ADDRESS" },
        { id: "birth", name: "Date of birth", type: "DATE" },
      ],
    }],
  }),
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories", () => ({
  useDocumentCategories: jest.fn(),
}));

const render_ = (kind: "DOCUMENT" | "TODO", categoryId: string | null) =>
  render(
    <TaskKindConfigFields idPrefix="t" kind={kind} attributeIds={[]} categoryId={categoryId}
      materials={[]} onChange={jest.fn()} />,
  );

describe("TaskKindConfigFields", () => {
  beforeEach(() => (useDocumentCategories as jest.Mock).mockReturnValue({ data: [], isLoading: false }));

  it("locks a field the task has to ask for, and lets any other be taken off or added", () => {
    const onChange = jest.fn();
    render(
      <TooltipProvider>
        <TaskKindConfigFields idPrefix="t" kind="FILL_FIELDS" onLinkPage attributeIds={["home", "phone"]}
          lockedAttributeIds={["home"]} categoryId={null} materials={[]} onChange={onChange} />
      </TooltipProvider>,
    );
    expect(screen.getByRole("img", { name: "Home address: needed for public holidays by country" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Home address" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove Phone" }));
    expect(onChange).toHaveBeenLastCalledWith({ attributeIds: ["home"] });

    fireEvent.click(screen.getByRole("button", { name: "Add field" }));
    fireEvent.click(screen.getByRole("button", { name: "Date of birth" }));
    expect(onChange).toHaveBeenLastCalledWith({ attributeIds: ["home", "phone", "birth"] });
  });

  it("does not offer an address on the link page", () => {
    render(
      <TaskKindConfigFields idPrefix="t" kind="FILL_FIELDS" onLinkPage attributeIds={[]} categoryId={null}
        materials={[]} onChange={jest.fn()} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add field" }));
    expect(screen.getByRole("button", { name: "Phone" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Home address" })).not.toBeInTheDocument();
  });

  it("asks no category of an Upload document task: any document closes it", () => {
    (useDocumentCategories as jest.Mock).mockReturnValue({ data: [{ id: "passport", name: "Passport" }], isLoading: false });
    render_("DOCUMENT", null);
    expect(screen.queryByLabelText(/Document Category/)).not.toBeInTheDocument();
    expect(screen.getByText(/uploaded through this task/)).toBeInTheDocument();
  });

  it("says where to add categories when a to-do requires a file and the company has none", () => {
    (useDocumentCategories as jest.Mock).mockReturnValue({ data: [], isLoading: false });
    render_("TODO", "");
    expect(screen.getByText(/No document categories yet — add them in Settings → People → Documents/)).toBeInTheDocument();
  });

  it("says nothing while the categories are still loading, or when there are some", () => {
    (useDocumentCategories as jest.Mock).mockReturnValue({ data: undefined, isLoading: true });
    const { unmount } = render_("TODO", "");
    expect(screen.queryByText(/No document categories yet/)).not.toBeInTheDocument();
    unmount();

    (useDocumentCategories as jest.Mock).mockReturnValue({ data: [{ id: "passport", name: "Passport" }], isLoading: false });
    render_("TODO", "passport");
    expect(screen.queryByText(/No document categories yet/)).not.toBeInTheDocument();
  });
});
