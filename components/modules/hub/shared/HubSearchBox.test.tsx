import { fireEvent, render, screen } from "@testing-library/react";
import { HubSearchBox } from "./HubSearchBox";

const mockPush = jest.fn();
let mockSearch: unknown;
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("../hooks", () => ({ useHubSearch: () => mockSearch }));
jest.mock("@/components/modules/hints", () => ({ useHint: () => ({}) }));

it("opens nothing on Enter while the rows are those of the words before", () => {
  const data = { pages: [{ id: "p1", title: "Holidays", context: null }], posts: [] };
  mockSearch = { data, isPlaceholderData: true, isFetching: true };
  const { rerender } = render(<HubSearchBox placeholder="Search" />);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "sick" } });
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  expect(mockPush).not.toHaveBeenCalled();

  mockSearch = { data, isPlaceholderData: false, isFetching: false };
  rerender(<HubSearchBox placeholder="Search" />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  expect(mockPush).toHaveBeenCalledWith("/hub/handbook/p1");
});
