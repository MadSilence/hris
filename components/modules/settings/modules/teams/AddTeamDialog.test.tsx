import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AddTeamDialog } from "./AddTeamDialog";

const mockMay = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: (asked: unknown) => mockMay(asked) }));
const mockPeople = jest.fn();
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeamPeople/useTeamPeople", () => ({
  useTeamPeople: (enabled: boolean) => mockPeople(enabled),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));

const show = () => render(<QueryClientProvider client={new QueryClient()}><AddTeamDialog onClose={jest.fn()} /></QueryClientProvider>);

beforeEach(() => mockPeople.mockReturnValue({ data: [] }));

it("offers members only to somebody who may place people", () => {
  mockMay.mockReturnValue(true);
  const { unmount } = show();
  expect(screen.getByText("Members")).toBeInTheDocument();
  unmount();
  mockMay.mockReturnValue(false);
  show();
  expect(screen.queryByText("Members")).not.toBeInTheDocument();
  expect(mockPeople).toHaveBeenLastCalledWith(false);
});
