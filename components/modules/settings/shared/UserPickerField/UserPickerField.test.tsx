import { render as rtlRender, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import userEvent from "@testing-library/user-event";
import type { UserRefDTO } from "@/models/segment/Segment";
import { UserPickerField } from "./UserPickerField";
import { selfFirst } from "./selfFirst";

const people: UserRefDTO[] = [
  { id: "a", firstName: "Ada", lastName: "Lovelace", email: "ada@x.io" },
  { id: "me", firstName: "Petr", lastName: "Kasta", email: "petr@x.io" },
  { id: "g", firstName: "Grace", lastName: "Hopper", email: "grace@x.io" },
] as UserRefDTO[];

jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: () => ({ items: people, isLoading: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn() }),
}));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get: jest.fn() } }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useOptionalCurrentUserId: () => "me" }));

const render = (ui: ReactElement) => rtlRender(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

beforeAll(() => {
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
});

describe("UserPickerField", () => {
  it("turns the field into the search: no second search box in the menu", async () => {
    render(<UserPickerField value={null} onChange={jest.fn()} placeholder="Pick someone" />);
    await userEvent.click(screen.getByRole("button", { name: /Pick someone/ }));
    const search = screen.getByRole("combobox");
    expect(search).toHaveAttribute("placeholder", "Find a person");
    expect(search).toHaveFocus();
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });

  it("lists the reader first as '(you)', one line a person, the current one ticked", async () => {
    render(<UserPickerField value={{ id: "g", firstName: "Grace", lastName: "Hopper" }} onChange={jest.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: /Grace Hopper/ }));
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("Petr Kasta (you)");
    expect(options[0]).not.toHaveTextContent("petr@x.io");
    expect(options[2]).toHaveAttribute("aria-selected", "true");
  });

  it("writes a person's note in grey after the name, and they can still be picked", async () => {
    const onChange = jest.fn();
    render(<UserPickerField value={null} onChange={onChange} noteFor={(id) => (id === "a" ? "· on leave until 4 Jan" : null)} />);
    await userEvent.click(screen.getByRole("button"));
    const note = screen.getByText("· on leave until 4 Jan");
    expect(note).toHaveClass("text-tertiary");
    await userEvent.click(note.closest("button")!);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
  });

  it("picks the first match on Enter", async () => {
    const onChange = jest.fn();
    render(<UserPickerField value={null} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: "me" }));
  });
});

describe("selfFirst", () => {
  it("moves only the reader, keeping the others in order", () => {
    expect(selfFirst(people, "me").map((p) => p.id)).toEqual(["me", "a", "g"]);
    expect(selfFirst(people, "nobody").map((p) => p.id)).toEqual(["a", "me", "g"]);
  });
});
