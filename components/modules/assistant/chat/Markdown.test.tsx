import { render, screen } from "@testing-library/react";
import { Markdown, parseBlocks, plainOfMarkdown, safeHref } from "./Markdown";

describe("an answer's words", () => {
  it("draws bold, bullets, steps and in-app links, and leaves HTML as the characters it is", () => {
    const { container } = render(
      <Markdown text={"You have **24 days** left.\n\n- one\n- two\n\n1. Open [Calendar](/calendar).\n2. Press it.\n\n<img src=x onerror=alert(1)>"} />,
    );
    expect(screen.getByText("24 days").tagName).toBe("STRONG");
    expect(container.querySelectorAll("ul li")).toHaveLength(2);
    expect(container.querySelectorAll("ol li")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Calendar" })).toHaveAttribute("href", "/calendar");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
  });

  it("never links outside noddo", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("https://evil.example")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref("/organization/people?f=1")).toBe("/organization/people?f=1");
    render(<Markdown text="[Click](https://evil.example)" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Click")).toBeInTheDocument();
  });

  it("opens a help article in place when there is a way to", () => {
    const onHelp = jest.fn();
    render(<Markdown text="More in [Requesting time off](/help/request-time-off)." onHelp={onHelp} />);
    screen.getByRole("button", { name: "Requesting time off" }).click();
    expect(onHelp).toHaveBeenCalledWith("request-time-off");
  });

  it("keeps a list apart from the paragraph before it, and copies without the marks", () => {
    expect(parseBlocks("Three steps:\n1. a\n2. b").map((b) => b.kind)).toEqual(["paragraph", "steps"]);
    expect(plainOfMarkdown("You have **24 days**.\n\n- [Open](/calendar)")).toBe("You have 24 days.\n\n- Open");
  });
});
