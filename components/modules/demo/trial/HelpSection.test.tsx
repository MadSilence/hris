import { render, screen } from "@testing-library/react";
import { HelpSection } from "./HelpSection";

const person = { name: "Ulia Smirnova", avatarUrl: null };

describe("HelpSection", () => {
  it("offers to write or book a call where a call can be booked", () => {
    render(<HelpSection person={person} callBooked={false} onWrite={jest.fn()} onBook={jest.fn()} />);
    expect(screen.getByText("Questions, setup, a quick tour — write or book a call anytime.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Book a call" })).toBeInTheDocument();
  });

  it("drops the call from its words, not only its button, with nowhere to book one", () => {
    render(<HelpSection person={person} callBooked={false} onWrite={jest.fn()} onBook={null} />);
    expect(screen.getByText("Questions, setup, a quick tour — write anytime.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Book a call" })).not.toBeInTheDocument();
  });
});
