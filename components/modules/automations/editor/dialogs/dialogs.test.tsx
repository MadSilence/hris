import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AutomationCheck } from "@/models/automations";
import { TurnOnDialog } from "./TurnOnDialog";
import { RunsGoingDialog } from "./RunsGoingDialog";

const check = (over: Partial<AutomationCheck> = {}): AutomationCheck => ({
  matchingCount: 48,
  matching: [],
  places: ["Poland", "Lithuania"],
  waitingCases: 0,
  messagesPerFiring: 1,
  volumeThreshold: 200,
  audiences: ["Managers", "Admin"],
  runsGoing: 0,
  examples: [],
  problems: [],
  ...over,
});

const turnOn = (over: Partial<React.ComponentProps<typeof TurnOnDialog>> = {}) => {
  const props: React.ComponentProps<typeof TurnOnDialog> = {
    open: true,
    name: "Long time off approval",
    check: check(),
    everyone: false,
    requests: true,
    notConnected: [],
    turning: false,
    error: null,
    onCancel: jest.fn(),
    onTestFirst: jest.fn(),
    onConfirm: jest.fn(),
    ...over,
  };
  render(<TurnOnDialog {...props} />);
  return props;
};

describe("TurnOnDialog", () => {
  it("says who it runs for, what it starts with and who hears from it", () => {
    const props = turnOn();
    const dialog = screen.getByRole("dialog", { name: "Turn on Long time off approval?" });
    expect(within(dialog).getByText((_, el) => el?.tagName === "SPAN" && /^It runs for 48.people in Poland and Lithuania\.$/.test(el.textContent ?? ""))).toBeInTheDocument();
    expect(within(dialog).getByText("It starts with new requests. Requests sent before today aren’t affected.")).toBeInTheDocument();
    expect(within(dialog).getByText("Managers and Admin will get requests and notifications from it.")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Turn on" }));
    expect(props.onConfirm).toHaveBeenCalledWith("NONE", false);
    fireEvent.click(within(dialog).getByRole("button", { name: "Test run first" }));
    expect(props.onTestFirst).toHaveBeenCalled();
  });

  it("asks about the cases already waiting, and Turn on says so under the box until a big send is acknowledged", () => {
    const props = turnOn({ check: check({ waitingCases: 6, messagesPerFiring: 40 }) });
    expect(screen.getByText("Who should it run for?")).toBeInTheDocument();
    expect(screen.queryByText(/This sends/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /^Also run it now for 6\swaiting requests$/ }));
    expect(screen.getByText("240 messages")).toBeInTheDocument();
    const confirm = screen.getByRole("button", { name: "Turn on" });
    // Never disabled: pressed too early it says why, and sends nothing.
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    expect(screen.getByText("Tick the box to send them")).toBeInTheDocument();
    expect(props.onConfirm).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.queryByText("Tick the box to send them")).not.toBeInTheDocument();
    fireEvent.click(confirm);
    expect(props.onConfirm).toHaveBeenCalledWith("ALL", true);
  });

  it("says who counts as a recent hire", () => {
    turnOn({ requests: false, waitingKind: "hires", check: check({ waitingCases: 3 }) });
    expect(screen.getByRole("radio", { name: /^Also run it now for 3\srecent hires$/ })).toBeInTheDocument();
    expect(screen.getByText("Started in the last 30 days")).toBeInTheDocument();
  });

  it("names the steps a run will skip, and shows a refusal inside the dialog", () => {
    turnOn({ notConnected: ["Ask to sign the handbook"], error: "We couldn’t turn it on. Try again.", everyone: true });
    expect(screen.getByText((_, el) => el?.tagName === "SPAN" && /^It runs for \d+.(people|person)\.$/.test(el.textContent ?? ""))).toBeInTheDocument();
    expect(screen.getByText("1 step isn’t connected yet, so runs skip it: Ask to sign the handbook.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t turn it on. Try again.");
  });
});

describe("RunsGoingDialog", () => {
  it("keeps the runs going as they are by default, and moves them when asked", () => {
    const onSave = jest.fn();
    render(<RunsGoingDialog open name="Probation review" runsGoing={3} saving={false} error={null} onCancel={jest.fn()} onSave={onSave} />);
    expect(screen.getByText("3 runs are still going. What should happen to them?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenLastCalledWith("KEEP");
    fireEvent.click(screen.getByRole("radio", { name: "Move them to the changes" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenLastCalledWith("MOVE");
  });
});
