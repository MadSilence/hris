import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { headcountByDepartment, headcountToday } from "@/test/fixtures/reportResults";
import { AddToHomeDialog } from "./AddToHomeDialog";
import { ReportWidgetView } from "./ReportWidget";

// Saving a pin is a server action; these views never save one.
jest.mock("@/components/hooks/useSaveUserSettings", () => ({ useSaveUserSettings: jest.fn() }));
jest.mock("@/components/modules/firstRun/actions", () => ({ skipFinishProfileAction: jest.fn() }));
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
// Saving Home is a server action; these views never save.
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: jest.fn() }));

const BY_DEPARTMENT: ReportDefinition = {
  dataset: "PEOPLE",
  shape: "AGGREGATE",
  measures: [{ id: "headcount" }],
  groupBy: [{ field: "sys:department" }],
  time: { mode: "AS_OF", asOf: { relative: "TODAY" } },
};
const TODAY_ONLY: ReportDefinition = { ...BY_DEPARTMENT, groupBy: [] };

const view = (body: React.ComponentProps<typeof ReportWidgetView>["body"], size: "S" | "M" | "L" = "M", onOpen = jest.fn()) => {
  render(<ReportWidgetView name="People by department" period="Today" size={size} body={body} onOpen={onOpen} />);
  return onOpen;
};

describe("the report widget's states", () => {
  it("failed: says so, and Try again runs it again", () => {
    const onRetry = jest.fn();
    view({ state: "failed", onRetry });
    expect(screen.getByText("We couldn’t load the report")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("no data: an empty report says nobody is in it yet", () => {
    view({ state: "noData" });
    expect(screen.getByText("Nothing to show yet")).toBeInTheDocument();
  });

  it("gone: a deleted or unshared report offers to take the widget off, and does not open", () => {
    const onRemove = jest.fn();
    view({ state: "gone", onRemove });
    expect(screen.getByText("Report not available")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open People by department" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove widget" }));
    expect(onRemove).toHaveBeenCalled();
  });

  it("Small: the biggest groups as a list, the rest counted", () => {
    view({ state: "chart", definition: BY_DEPARTMENT, result: headcountByDepartment(6) }, "S");
    expect(screen.getByText("Team 1")).toBeInTheDocument();
    expect(screen.getByText("+3 more")).toBeInTheDocument();
  });

  it("Small: a donut's shares are of the whole, the folded groups included", () => {
    const definition: ReportDefinition = { ...BY_DEPARTMENT, chart: { type: "DONUT" } };
    const result = headcountByDepartment(6);
    result.rows = result.rows.map((row) => ({ ...row, values: { headcount: 10 }, suppressed: undefined }));
    view({ state: "chart", definition, result }, "S");
    expect(screen.getAllByText("17%")).toHaveLength(3);
  });

  it("Small: a single number for a report without a split", () => {
    view({ state: "chart", definition: TODAY_ONLY, result: headcountToday() }, "S");
    expect(screen.getByText("128")).toBeInTheDocument();
  });

  it("a click opens the report", () => {
    const onOpen = view({ state: "chart", definition: TODAY_ONLY, result: headcountToday() });
    fireEvent.click(screen.getByRole("button", { name: "Open People by department" }));
    expect(onOpen).toHaveBeenCalled();
  });
});

describe("Add to Home", () => {
  const dialog = (sizes: ("S" | "M" | "L")[], onAdd = jest.fn()) => {
    render(
      <AddToHomeDialog
        open
        onOpenChange={jest.fn()}
        name="People by department"
        period="Today"
        sizes={sizes}
        body={{ state: "chart", definition: TODAY_ONLY, result: headcountToday() }}
        onAdd={onAdd}
      />,
    );
    return onAdd;
  };

  it("shows every size the report has, Medium picked first, and adds the one picked", () => {
    const onAdd = dialog(["S", "M", "L"]);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    ["Small", "Medium", "Large"].forEach((word, i) => expect(radios[i]).toHaveTextContent(word));
    expect(screen.getByRole("radio", { name: /Medium/ })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: /Large/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add to Home" }));
    expect(onAdd).toHaveBeenCalledWith("L");
  });

  it("a report with one size still opens, showing that one", () => {
    const onAdd = dialog(["L"]);
    expect(screen.getAllByRole("radio")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Add to Home" }));
    expect(onAdd).toHaveBeenCalledWith("L");
  });
});
