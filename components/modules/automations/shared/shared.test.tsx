import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AiPromptField } from "./AiPromptField";
import { AutomationStatusBadge } from "./AutomationStatusBadge";
import { AUTOMATION_ICONS, AutomationIcon, defaultIconFor } from "./AutomationIcon";

describe("AutomationStatusBadge", () => {
  it.each([
    ["ACTIVE", "Active", "approved"],
    ["DRAFT", "Draft", "draft"],
    ["ARCHIVED", "Archived", "archived"],
    ["PAUSED", "Paused", "inactive"],
  ] as const)("%s reads %s in the %s tone (Q-7: Paused is inactive)", (status, word, tone) => {
    const { container } = render(<AutomationStatusBadge status={status} />);

    expect(screen.getByText(word)).toBeInTheDocument();
    expect(container.querySelector("[data-slot=status-badge]")).toHaveAttribute("data-status", tone);
  });
});

describe("AutomationIcon", () => {
  it("falls back to what the trigger is about", () => {
    expect(defaultIconFor({ type: "PERSON_HIRED" })).toBe("user-add");
    expect(defaultIconFor({ type: "EVENT", event: "TIME_OFF_REQUESTED" })).toBe("sun");
    expect(defaultIconFor({ type: "DATE_OFFSET", field: "DATE_OF_BIRTH" })).toBe("cake");
    expect(defaultIconFor({ type: "FIELD_CHANGED" })).toBe("change");
    expect(defaultIconFor(null)).toBe("bell");
    expect(Object.keys(AUTOMATION_ICONS)).toContain(defaultIconFor({ type: "SCHEDULE" }));
  });

  it("offers the twelve codes the server accepts", () => {
    expect(Object.keys(AUTOMATION_ICONS)).toEqual([
      "sun", "approval", "user-add", "logout", "document", "signature",
      "calendar", "bell", "cake", "party", "change", "task",
    ]);
  });

  it("still draws a retired icon a flow was stored with", () => {
    const { container: retired } = render(<AutomationIcon icon="thermometer" trigger={{ type: "PERSON_HIRED" }} />);
    const { container: fallback } = render(<AutomationIcon icon={null} trigger={{ type: "PERSON_HIRED" }} />);
    expect(retired.innerHTML).not.toEqual(fallback.innerHTML);
  });
});

describe("AiPromptField", () => {
  const Field: React.FC<{ onSubmit: (value: string) => void; busy?: boolean; error?: string | null }> = (props) => {
    const [value, setValue] = React.useState("");
    return <AiPromptField value={value} onChange={setValue} variant="dialog" {...props} />;
  };

  it("sends nothing until there is text, then sends it", () => {
    const onSubmit = jest.fn();
    render(<Field onSubmit={onSubmit} />);

    // Never shown disabled: with the field empty the button puts the focus in it.
    const button = screen.getByRole("button", { name: "Draft with AI" });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Describe what should happen")).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Describe what should happen"), { target: { value: "  Tell HR  " } });
    fireEvent.click(screen.getByRole("button", { name: "Draft with AI" }));

    expect(onSubmit).toHaveBeenCalledWith("Tell HR");
  });

  it("sends on ⌘/Ctrl + Enter", () => {
    const onSubmit = jest.fn();
    render(<Field onSubmit={onSubmit} />);

    const field = screen.getByLabelText("Describe what should happen");
    fireEvent.change(field, { target: { value: "Tell HR" } });
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true });

    expect(onSubmit).toHaveBeenCalledWith("Tell HR");
  });

  it("is read only and says Drafting… while it sends, and shows an error under it", () => {
    render(<Field onSubmit={jest.fn()} busy error="We couldn't draft it. Your text is still here." />);

    expect(screen.getByLabelText("Describe what should happen")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: /Drafting…/ })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn't draft it. Your text is still here.");
  });
});
