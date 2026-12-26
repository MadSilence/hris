import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ForbiddenError } from "@/components/clients/exceptions";
import type { Place } from "@/models/place";
import { PlacePeople } from "./PlacePeople";

jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

const anna = { id: "1", firstName: "Anna", lastName: "Berg", email: "a@x", status: "ACTIVE", jobName: null };
const answer = (items: unknown[], more: object = {}) => ({
  items, total: items.length, limited: false, error: null, isLoading: false, hasNextPage: false,
  refetch: jest.fn(), fetchNextPage: jest.fn(), ...more,
});
const mockPeople = jest.fn();
jest.mock("@/components/audience/assignment/hooks/useAssignedUsers", () => ({
  ...jest.requireActual("@/components/audience/assignment/hooks/useAssignedUsers"),
  useAssignedUsers: (_path: string, _id: string, q: string) => mockPeople(q),
}));
const show = () =>
  render(<QueryClientProvider client={new QueryClient()}><PlacePeople kind="offices" place={{ id: "vno", name: "Vilnius" } as Place} canEdit /></QueryClientProvider>);

describe("the people of an office", () => {
  afterEach(() => jest.useRealTimers());

  it("does not say nobody is here while a cleared search is being answered", () => {
    jest.useFakeTimers();
    mockPeople.mockImplementation((q: string) => (q ? answer([]) : answer([anna])));
    show();
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "zz" } });
    act(() => void jest.advanceTimersByTime(300));
    fireEvent.change(field, { target: { value: "" } });
    expect(screen.queryByText("No people assigned yet")).not.toBeInTheDocument();
    act(() => void jest.advanceTimersByTime(300));
    expect(screen.getByText("Anna Berg")).toBeInTheDocument();
  });

  it("keeps the people read so far when the next page fails, and offers it again", () => {
    const people = answer([anna], { error: new Error("Broken"), isFetchNextPageError: true, hasNextPage: true });
    mockPeople.mockReturnValue(people);
    show();
    expect(screen.getByText("Anna Berg")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(people.fetchNextPage).toHaveBeenCalled();
  });

  it("tells a refusal from a failure", () => {
    mockPeople.mockReturnValue(answer([], { error: new ForbiddenError("") }));
    show();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Anna Berg")).not.toBeInTheDocument();
  });
});
