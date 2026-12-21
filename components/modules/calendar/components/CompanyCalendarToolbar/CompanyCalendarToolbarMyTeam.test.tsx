import { fireEvent, render, screen } from "@testing-library/react";
import type { FilterDTO } from "@/models/user/fields";
import { CompanyCalendarToolbar } from "./CompanyCalendarToolbar";

jest.mock("@/components/audience/FilterPopover", () => ({
  FilterPopover: (props: { value: FilterDTO[]; onChange: (next: FilterDTO[]) => void }) => (
    <div>
      <span data-test="builder">{JSON.stringify(props.value)}</span>
      <button type="button" onClick={() => props.onChange([...props.value, { field: "sys:office", op: "eq", value: "o1" }])}>
        add office
      </button>
    </div>
  ),
}));
jest.mock("@/components/audience/AppliedFilterChips", () => ({
  AppliedFilterChip: (props: { field: { label: string }; onRemove: () => void }) => (
    <button type="button" onClick={props.onRemove}>
      remove {props.field.label}
    </button>
  ),
}));
jest.mock("@/components/ui/SearchBox", () => ({ SearchBox: () => null }));

const MY_TEAM: FilterDTO = { field: "sys:my_team", op: "eq" };

const renderToolbar = (filters: FilterDTO[], onFiltersChange: (next: FilterDTO[]) => void) =>
  render(
    <CompanyCalendarToolbar
      query=""
      onQueryChange={jest.fn()}
      fields={[]}
      filters={filters}
      onFiltersChange={onFiltersChange}
      person={null}
      onClearPerson={jest.fn()}
      grouping={null}
      groupingOptions={[]}
      onGroupingChange={jest.fn()}
      scale="month"
      onScaleChange={jest.fn()}
      onToday={jest.fn()}
    />,
  );

describe("CompanyCalendarToolbar — My team", () => {
  it("keeps My team out of the filter builder, as a chip of its own, and keeps it when a filter is added", () => {
    const onFiltersChange = jest.fn();
    renderToolbar([MY_TEAM], onFiltersChange);
    expect(screen.getByTestId("builder")).toHaveTextContent("[]");
    fireEvent.click(screen.getByText("add office"));
    expect(onFiltersChange).toHaveBeenLastCalledWith([MY_TEAM, { field: "sys:office", op: "eq", value: "o1" }]);
  });

  it("takes My team off from its chip, leaving the other filters", () => {
    const onFiltersChange = jest.fn();
    const office: FilterDTO = { field: "sys:office", op: "eq", value: "o1" };
    renderToolbar([MY_TEAM, office], onFiltersChange);
    fireEvent.click(screen.getByText("remove My team"));
    expect(onFiltersChange).toHaveBeenLastCalledWith([office]);
  });
});
