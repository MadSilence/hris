import { fireEvent, render, screen } from "@testing-library/react";
import type { AutomationTemplate } from "@/models/automations";
import { NewAutomationDialog, TemplatesTab } from "./NewAutomationDialog";

// jsdom's File cannot read its text.
const textFile = Object.assign(new File(["Day one"], "checklist.txt", { type: "text/plain" }), { text: async () => "Day one" });

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: jest.fn() }) }));

const ask = jest.fn();
jest.mock("@/components/providers/AssistantContext", () => ({
  ...jest.requireActual("@/components/providers/AssistantContext"),
  useAssistant: () => ({ ...jest.requireActual("@/components/providers/AssistantContext").useAssistant(), ask }),
}));


const template = (key: string, name: string, category: string): AutomationTemplate => ({
  key,
  name,
  description: "",
  category,
  definition: {
    trigger: { type: "DATE_OFFSET", field: "HIRE_DATE", direction: "BEFORE", days: 7 },
    conditions: { filters: [], excludeUserIds: [] },
    steps: [{ id: "s1", type: "SEND_EMAIL" }],
  },
});

let templates: { data?: AutomationTemplate[]; isLoading: boolean; error: Error | null } = { isLoading: false, error: null };
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomationTemplates: () => ({ ...templates, refetch: jest.fn() }),
}));
jest.mock("./seams", () => ({
  useAutomationWords: () => ({ triggerLine: () => "7 days before the hire date", stepTitle: () => "Email the new teammate" }),
}));

beforeEach(() => {
  push.mockReset();
  ask.mockReset();
  templates = {
    isLoading: false,
    error: null,
    data: [
      template("welcome", "Welcome email before the first day", "Onboarding"),
      template("birthday", "Birthday", "Celebrations"),
      template("leave", "A long leave approved", "Time off"),
    ],
  };
});

describe("New automation", () => {
  it("lists the templates with what starts them and what they do, and filters by category", () => {
    render(<NewAutomationDialog open onOpenChange={jest.fn()} />);

    expect(screen.getByRole("heading", { name: "New agent or flow" })).toBeInTheDocument();
    expect(screen.getAllByText("7 days before the hire date")).toHaveLength(3);
    // Line 2 says what a template does: a known template its own line, another its first step's title.
    expect(screen.getByText("Tell their manager")).toBeInTheDocument();
    expect(screen.getAllByText("Email the new teammate")).toHaveLength(2);
    // Only the categories that have a template.
    expect(screen.queryByRole("button", { name: "Compliance" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Time off" }));

    expect(screen.getByRole("link", { name: /A long leave approved/ })).toHaveAttribute("href", "/automations/new?template=leave");
    expect(screen.queryByRole("link", { name: /Birthday/ })).not.toBeInTheDocument();
  });

  it("starts from scratch, or hands the prompt to noddo in the panel", async () => {
    const onOpenChange = jest.fn();
    render(<NewAutomationDialog open onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Start from scratch" }));
    expect(push).toHaveBeenLastCalledWith("/automations/new");

    fireEvent.change(screen.getByLabelText("Describe what should happen"), { target: { value: "Tell HR & the manager" } });
    fireEvent.change(document.querySelector("input[type=file]")!, { target: { files: [textFile] } });
    await screen.findByRole("button", { name: /checklist\.txt/ });
    fireEvent.click(screen.getByRole("button", { name: "Draft with AI" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(ask).toHaveBeenCalledWith("Tell HR & the manager", [expect.objectContaining({ name: "checklist.txt" })]);
  });

  it("keeps the AI field and Start from scratch when the templates do not load", () => {
    templates = { isLoading: false, error: new Error("boom") };
    render(<NewAutomationDialog open onOpenChange={jest.fn()} />);

    expect(screen.getByText("We couldn’t load the templates")).toBeInTheDocument();
    expect(screen.getByLabelText("Describe what should happen")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start from scratch" })).toBeInTheDocument();
  });
});

describe("The Templates tab", () => {
  it("opens a template for whoever may create one, and only shows it to a reader", () => {
    const { unmount } = render(<TemplatesTab />);
    expect(screen.getByRole("link", { name: /Birthday/ })).toHaveAttribute("href", expect.stringContaining("birthday"));
    unmount();

    render(<TemplatesTab canUse={false} />);
    expect(screen.getByText("Birthday")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
