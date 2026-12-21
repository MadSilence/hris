import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PeopleTopbar from "./PeopleTopbar";

type FilterDouble = { chipsShown?: number };
jest.mock("@/components/audience/FilterPopover", () => ({
  FilterPopover: (props: FilterDouble) => <span data-test="chips-shown">{props.chipsShown}</span>,
}));

const base = {
  query: "",
  onQueryChangeAction: jest.fn(),
  columns: [],
  onColumnsChangeAction: jest.fn(),
  filters: [],
  onFiltersChangeAction: jest.fn(),
  fields: [],
  groupingOptions: ["DEPARTMENT", "TEAM", "OFFICE"] as ("DEPARTMENT" | "TEAM" | "OFFICE")[],
  onGroupingChangeAction: jest.fn(),
};

describe("PeopleTopbar", () => {
  it("draws Search, Filter, Group, Drafts and Columns, Group off by default", () => {
    render(<PeopleTopbar {...base} grouping={null} drafts={{ count: 3, showing: false, onChange: jest.fn() }} />);

    expect(screen.getByPlaceholderText("Search in People")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Group" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Drafts 3" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Columns" })).toBeInTheDocument();
    expect(screen.getByTestId("chips-shown")).toHaveTextContent("3");
  });

  it("shows the picked Group pill, which ungroups, and gives one chip's place to it", async () => {
    const onGroupingChangeAction = jest.fn();
    render(<PeopleTopbar {...base} grouping="TEAM" onGroupingChangeAction={onGroupingChangeAction} />);

    expect(screen.getByText("Group:")).toBeInTheDocument();
    expect(screen.getByTestId("chips-shown")).toHaveTextContent("2");
    await userEvent.setup().click(screen.getByRole("button", { name: "Ungroup" }));
    expect(onGroupingChangeAction).toHaveBeenCalledWith(null);
  });

  it("offers Hide samples only in a demo company, and no Drafts chip without drafts", () => {
    const { rerender } = render(<PeopleTopbar {...base} grouping={null} drafts={{ count: 0, showing: false, onChange: jest.fn() }} />);
    expect(screen.queryByRole("button", { name: "Hide samples" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Drafts/ })).not.toBeInTheDocument();

    rerender(<PeopleTopbar {...base} grouping={null} samples={{ hiding: true, onChange: jest.fn() }} />);
    expect(screen.getByRole("button", { name: "Hide samples" })).toHaveAttribute("aria-pressed", "true");
  });

  it("leaves Columns out for a reader who may not choose them", () => {
    render(<PeopleTopbar {...base} grouping={null} canChooseColumns={false} />);
    expect(screen.queryByRole("button", { name: "Columns" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Group" })).toBeInTheDocument();
  });
});
