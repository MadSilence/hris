import { fireEvent, render, screen } from "@testing-library/react";
import { AskForAddressDialog } from "./AskForAddressDialog";

const mutate = jest.fn();
let error: Error | null = null;
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useHolidayMutation: () => ({ mutate, isPending: false, error, reset: jest.fn() }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const people = [
  { id: "a", name: "Alex Turner", avatarUrl: null, jobName: "Sales manager" },
  { id: "b", name: "Nina Clark", avatarUrl: null, jobName: null },
];

describe("AskForAddressDialog", () => {
  it("asks everybody listed and closes only on success", () => {
    const onOpenChange = jest.fn();
    render(<AskForAddressDialog open onOpenChange={onOpenChange} people={people} />);
    expect(screen.getByRole("dialog", { name: "Ask 2 people for their home address?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask 2 people" }));
    expect(mutate.mock.calls[0][0]).toEqual([["a", "b"]]);
    expect(onOpenChange).not.toHaveBeenCalled();
    mutate.mock.calls[0][1].onSuccess();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("stays open with the refusal", () => {
    error = new Error("Nobody to ask");
    render(<AskForAddressDialog open onOpenChange={jest.fn()} people={people.slice(0, 1)} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Nobody to ask");
    expect(screen.getByRole("button", { name: "Ask 1 person" })).toBeInTheDocument();
  });
});
