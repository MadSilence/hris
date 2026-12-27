import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import { parseTokens, readEditable, serializeTokens, tokenNames, tokensAsWords } from "./tokens";
import { TokenTextField } from "./TokenTextField";

describe("tokens", () => {
  it("parses {name} into tokens and writes the same text back", () => {
    const text = "Hi {firstName}, you start on {startDate}. {not a token}";
    const pieces = parseTokens(text);
    expect(pieces).toEqual([
      { kind: "text", text: "Hi " },
      { kind: "token", name: "firstName" },
      { kind: "text", text: ", you start on " },
      { kind: "token", name: "startDate" },
      { kind: "text", text: ". {not a token}" },
    ]);
    expect(serializeTokens(pieces)).toBe(text);
    expect(tokenNames("{a}{b}{a}")).toEqual(["a", "b"]);
    expect(tokensAsWords("Book {firstName}", (n) => `<${n}>`)).toBe("Book <firstName>");
  });

  it("reads the field's DOM as stored text: a chip is {name}, a line break is a new line", () => {
    const root = document.createElement("div");
    root.innerHTML = 'Hi <span data-token="firstName" contenteditable="false">First name</span>,<div>see you</div><br>';
    expect(readEditable(root)).toBe("Hi {firstName},\nsee you\n");
  });
});

describe("TokenTextField", () => {
  const Harness: React.FC<{ initial: string; onChange: (v: string) => void; multiline?: boolean; maxLength?: number }> = ({ initial, onChange, multiline, maxLength }) => {
    const [value, setValue] = React.useState(initial);
    return (
      <TokenTextField
        aria-label="Message"
        multiline={multiline}
        maxLength={maxLength}
        exampleOf={(name) => (name === "firstName" ? "Anna" : undefined)}
        unavailable={[{ name: "jobTitle", why: "You can’t use Job title, Bob doesn’t have one" }]}
        broken={{ lastName: "Bob Stone" }}
        value={value}
        placeholders={["firstName", "leaveStart"]}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
      />
    );
  };

  const caretAfter = (node: Node) => {
    const range = document.createRange();
    range.setStartAfter(node);
    range.collapse(true);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  it("draws each {name} as a chip and keeps {name} when text is typed around it", () => {
    const onChange = jest.fn();
    render(<Harness initial="Hi {firstName}" onChange={onChange} />);
    const field = screen.getByRole("textbox", { name: "Message" });
    const chip = field.querySelector('[data-token="firstName"]');
    expect(chip).toHaveTextContent("First name");
    field.appendChild(document.createTextNode("!"));
    fireEvent.input(field);
    expect(onChange).toHaveBeenLastCalledWith("Hi {firstName}!");
  });

  it("Backspace right after a chip removes the whole token", () => {
    const onChange = jest.fn();
    render(<Harness initial="Hi {firstName}" onChange={onChange} />);
    const field = screen.getByRole("textbox", { name: "Message" });
    const chip = field.querySelector('[data-token="firstName"]') as Node;
    caretAfter(chip);
    fireEvent.keyDown(field, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("Hi ");
    expect(field.querySelector("[data-token]")).toBeNull();
  });

  /** Types `text` after what the field holds, the caret at its end. */
  const type = (text: string) => {
    const field = screen.getByRole("textbox", { name: "Message" });
    const last = field.lastChild;
    const node = last instanceof Text ? last : field.appendChild(document.createTextNode(""));
    node.data += text;
    const range = document.createRange();
    range.setStart(node, node.length);
    range.collapse(true);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    fireEvent.input(field);
    return field;
  };

  it("\"/\" after a space offers the fields, typing narrows them, Enter puts the token in the slash's place", () => {
    const onChange = jest.fn();
    render(<Harness initial="" onChange={onChange} />);
    type("Hi /");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["First nameAnna", "First day off"]);
    const field = type("first n");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith("Hi {firstName}");
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("the arrows move the choice and a click picks", () => {
    const onChange = jest.fn();
    render(<Harness initial="" onChange={onChange} />);
    const field = type("/");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "First day off" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("option", { name: /First name/ }));
    expect(onChange).toHaveBeenLastCalledWith("{firstName}");
  });

  it("a slash inside a word, or \"@\", is plain text", () => {
    render(<Harness initial="" onChange={jest.fn()} />);
    type("and/or");
    expect(screen.queryByRole("option")).toBeNull();
    type(" @");
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("Escape leaves the slash as text, and typing on does not ask again", () => {
    const onChange = jest.fn();
    render(<Harness initial="" onChange={onChange} />);
    const field = type("/f");
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("option")).toBeNull();
    type("i");
    expect(screen.queryByRole("option")).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith("/fi");
  });

  it("typing for a field somebody lacks says who, with nothing to pick", () => {
    render(<Harness initial="" onChange={jest.fn()} />);
    type("/job");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getByText("You can’t use Job title, Bob doesn’t have one")).toBeInTheDocument();
  });

  it("a token somebody lacks is marked, with their name on it", () => {
    render(<Harness initial="{firstName} {lastName}" onChange={jest.fn()} />);
    expect(screen.getByText("Last name")).toHaveClass("text-status-declined-text");
    expect(screen.getByText("Last name")).toHaveAttribute("title", "Bob Stone");
    expect(screen.getByText("First name")).toHaveClass("text-accent-text");
  });

  it("typing stops at the limit, where a token counts by its label", () => {
    const onChange = jest.fn();
    render(<Harness initial="{firstName}" onChange={onChange} maxLength={12} />);
    type("ab");
    expect(onChange).toHaveBeenLastCalledWith("{firstName}ab");
    const field = type("c");
    expect(onChange).toHaveBeenLastCalledWith("{firstName}ab");
    expect(field).toHaveTextContent("First nameab");
  });

  it("one line: Enter adds no line", () => {
    const onChange = jest.fn();
    render(<Harness initial="Subject" onChange={onChange} />);
    const field = screen.getByRole("textbox", { name: "Message" });
    const event = fireEvent.keyDown(field, { key: "Enter" });
    expect(event).toBe(false);
  });
});
