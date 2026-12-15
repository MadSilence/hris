import { fireEvent, render, screen } from "@testing-library/react";
import { TooltipProvider } from "@/components/desact/tooltip";
import { headerButtons } from "../state/editorLogic";
import { StepMenu } from "../windows/StepSettingsWindow";
import { EditorHeader } from "./EditorHeader";
import { ToolBlock } from "./ToolBlock";

const header = (
  status: "DRAFT" | "ACTIVE" | "PAUSED",
  readMode = false,
  over: { changed?: boolean; notLive?: boolean; icon?: string | null } = {},
) => {
  const onButton = jest.fn();
  const onRename = jest.fn();
  const onIcon = jest.fn();
  render(
    <TooltipProvider>
      <EditorHeader
        name="Long time off approval"
        icon={over.icon ?? null}
        trigger={{ type: "PERSON_HIRED" }}
        status={status}
        buttons={headerButtons({ status, readMode, canManage: true, system: false, changed: over.changed })}
        canRename={!readMode}
        saveState={readMode ? null : "saved"}
        notLive={over.notLive}
        onRename={onRename}
        onIcon={onIcon}
        onClose={jest.fn()}
        onButton={onButton}
      />
    </TooltipProvider>,
  );
  return Object.assign(onButton, { onRename, onIcon });
};

const buttonNames = () =>
  screen
    .getAllByRole("button")
    .map((b) => b.textContent ?? "")
    .filter((text) => text.length > 0 && text !== "Long time off approval");

describe("EditorHeader", () => {
  it("shows Turn on for a draft, which saves by itself: no Save draft, and Saved beside it", () => {
    const onButton = header("DRAFT");
    expect(buttonNames()).toEqual(["Test run", "Turn on"]);
    expect(screen.getByTestId("save-state")).toHaveTextContent("Saved");
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    expect(onButton).toHaveBeenCalledWith("turnOn");
  });

  it("shows Turn off on an active one with nothing kept to save", () => {
    header("ACTIVE");
    expect(buttonNames()).toEqual(["Test run", "Turn off"]);
  });

  it("offers Discard on an active one with changes kept, and says they are not live yet", () => {
    header("ACTIVE", false, { changed: true, notLive: true });
    expect(buttonNames()).toEqual(["Test run", "Discard", "Save changes"]);
    expect(screen.getByTestId("save-state")).toHaveTextContent("Changes not live yet · Saved");
  });

  it("renames in place: Enter saves, Esc puts it back", () => {
    const { onRename } = header("DRAFT");
    fireEvent.click(screen.getByRole("button", { name: "Rename Long time off approval" }));
    const field = screen.getByRole("textbox", { name: "Name" });
    fireEvent.change(field, { target: { value: "Long leave approval" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onRename).toHaveBeenCalledWith("Long leave approval");

    fireEvent.click(screen.getByRole("button", { name: "Rename Long time off approval" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Something else" } });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Name" }), { key: "Escape" });
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("textbox", { name: "Name" })).not.toBeInTheDocument();
  });

  it("changes the icon from a menu of twelve under the tile, each named for what it is about", () => {
    const { onIcon } = header("DRAFT");
    fireEvent.click(screen.getByRole("button", { name: "Icon" }));
    expect(screen.getByRole("radio", { name: "Onboarding", checked: true })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual([
      "Time off",
      "Approval",
      "Onboarding",
      "Offboarding",
      "Documents",
      "Signing",
      "A date comes up",
      "Reminder",
      "Birthday",
      "Work anniversary",
      "A change",
      "Tasks",
    ]);
    fireEvent.click(screen.getByRole("radio", { name: "Work anniversary" }));
    expect(onIcon).toHaveBeenCalledWith("party");
  });

  it("keeps a retired icon on the tile without offering it or marking another as picked", () => {
    header("DRAFT", false, { icon: "thermometer" });
    fireEvent.click(screen.getByRole("button", { name: "Icon" }));
    expect(screen.getAllByRole("radio")).toHaveLength(12);
    expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();
  });

  it("shows Turn on on a paused one, and Save changes only once something is kept to save", () => {
    header("PAUSED");
    expect(buttonNames()).toEqual(["Test run", "Turn on"]);
  });

  it("offers Edit in read mode, and the name is not a button there", () => {
    header("ACTIVE", true);
    expect(buttonNames()).toEqual(["Test run", "Edit"]);
    expect(screen.queryByRole("button", { name: "Rename Long time off approval" })).not.toBeInTheDocument();
  });
});

describe("ToolBlock", () => {
  it("hides noddo AI and Add a step in read mode, and toggles a tool", () => {
    const onToggle = jest.fn();
    const { rerender } = render(
      <TooltipProvider>
        <ToolBlock open="who" readOnly={false} onToggle={onToggle} />
      </TooltipProvider>,
    );
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "noddo AI",
      "Add a step",
      "Who it runs for",
      "Run history",
      "Versions",
    ]);
    expect(screen.getByRole("button", { name: "Who it runs for" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Run history" }));
    expect(onToggle).toHaveBeenCalledWith("runs");

    rerender(
      <TooltipProvider>
        <ToolBlock open={null} readOnly onToggle={onToggle} />
      </TooltipProvider>,
    );
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Who it runs for", "Run history", "Versions"]);
  });
});

describe("StepMenu", () => {
  const menu = (skipped = false) => {
    const props = {
      skipped,
      open: true,
      onOpenChange: jest.fn(),
      onDuplicate: jest.fn(),
      onToggleSkip: jest.fn(),
      onRemove: jest.fn(),
    };
    render(<StepMenu {...props} />);
    return props;
  };

  it("offers Duplicate, Skip for now and, past a separator, Remove step", () => {
    menu();
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Duplicate step", "Skip for now", "Remove step"]);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("removes without asking, and offers Don't skip on a skipped step", () => {
    const props = menu(true);
    expect(screen.getByRole("menuitem", { name: "Don’t skip" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove step" }));
    expect(props.onRemove).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
