import { fireEvent, render, screen } from "@testing-library/react";
import { AutomationEditorContainer } from "./AutomationEditorContainer";

type Query = { data?: unknown; error: Error | null; isLoading: boolean; refetch: jest.Mock };
const settled = (over: Partial<Query> = {}): Query => ({ data: undefined, error: null, isLoading: false, refetch: jest.fn(), ...over });
let templates: Query;

jest.mock("next/navigation", () => ({
  notFound: jest.fn(),
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/layout/AppFrame", () => ({ useAppFrame: () => undefined }));
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomation: () => settled(),
  useAutomationCatalog: () => settled({ data: { actions: [] } }),
  useAutomationTemplates: () => templates,
}));
jest.mock("./AutomationEditor", () => ({
  AutomationEditor: ({ initial }: { initial: { draft: { name: string } } }) => <div>editor of “{initial.draft.name}”</div>,
}));

describe("a flow opened from a template", () => {
  it("says the template did not load, and tries again, rather than opening an empty flow", () => {
    templates = settled({ error: new Error("boom") });
    render(<AutomationEditorContainer templateKey="welcome" />);

    expect(screen.getByText("We couldn’t load this template")).toBeInTheDocument();
    expect(screen.queryByText(/editor of/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(templates.refetch).toHaveBeenCalled();
  });

  it("says a template nobody knows does not exist", () => {
    templates = settled({ data: [] });
    render(<AutomationEditorContainer templateKey="gone" />);

    expect(screen.getByText("This template doesn’t exist")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("opens the template, and an empty flow without one", () => {
    templates = settled({ data: [{ key: "welcome", name: "Welcome", description: null, definition: { trigger: null, steps: [] } }] });
    const { unmount } = render(<AutomationEditorContainer templateKey="welcome" />);
    expect(screen.getByText("editor of “Welcome”")).toBeInTheDocument();
    unmount();
    render(<AutomationEditorContainer />);
    expect(screen.getByText("editor of “”")).toBeInTheDocument();
  });
});
