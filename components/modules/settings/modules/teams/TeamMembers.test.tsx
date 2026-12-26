import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ForbiddenError } from "@/components/clients/exceptions";
import { TeamMembers } from "./TeamMembers";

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
  render(<QueryClientProvider client={new QueryClient()}><TeamMembers teamId="t" canEdit /></QueryClientProvider>);

describe("the people of a team", () => {
  afterEach(() => jest.useRealTimers());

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
