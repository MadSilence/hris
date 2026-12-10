import { fireEvent, render, screen } from "@testing-library/react";
import type { ReportResult } from "@/api/modules/reports/dto";
import { drilledPeople, PeopleBehindNumber, peopleListDefinition, peopleTableHref, type DrilledPerson } from "./ReportPeopleView";

const people: DrilledPerson[] = [
  { id: "u1", name: "Anna Lee", job: "Product designer", office: "Vilnius", startDate: "2024-03-12" },
  { id: "u2", name: "Ben King", job: "Backend engineer", office: "Warsaw", startDate: "2022-02-03" },
];

const filters = [{ field: "sys:department", op: "in" as const, values: ["eng"] }];

describe("the people behind a number", () => {
  it("says how many and where, lists them, and opens the People table on the same filters", () => {
    const onBack = jest.fn();
    render(
      <PeopleBehindNumber
        group="Engineering"
        line="Headcount by department · today"
        drilldown={{ total: 2, truncated: false, filters }}
        people={people}
        isLoading={false}
        onBack={onBack}
      />,
    );
    expect(screen.getByText("2 people in Engineering")).toBeInTheDocument();
    expect(screen.getByText("Headcount by department · today")).toBeInTheDocument();
    expect(screen.getByText("Anna Lee")).toBeInTheDocument();
    expect(screen.getByText("Backend engineer")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open in People" })).toHaveAttribute("href", peopleTableHref(filters));
    expect(screen.queryByText(/Showing/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalled();
  });

  it("says a capped list shows only some of the people, and where to see them all", () => {
    render(
      <PeopleBehindNumber
        group="Engineering"
        line="Headcount · today"
        drilldown={{ total: 640, truncated: true, filters }}
        people={people}
        isLoading={false}
        onBack={() => undefined}
      />,
    );
    expect(screen.getByText("640 people in Engineering")).toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 640 people. Open in People to see them all.")).toBeInTheDocument();
  });

  it("keeps a past or bucketed cell a fixed list — no Open in People", () => {
    render(
      <PeopleBehindNumber
        group="2–4 y"
        line="People by tenure · today"
        drilldown={{ total: 640, truncated: true }}
        people={people}
        isLoading={false}
        onBack={() => undefined}
      />,
    );
    expect(screen.queryByRole("link", { name: "Open in People" })).not.toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 640 people.")).toBeInTheDocument();
  });

  it("asks for the people by id, leavers included, A–Z by first name", () => {
    const definition = peopleListDefinition(["u1", "u2"]);
    expect(definition.population).toEqual({ filters: [{ field: "sys:person", op: "in", values: ["u1", "u2"] }], includeInactive: true });
    expect(definition.limit).toBe(2);
    const result: ReportResult = {
      shape: "TABLE",
      columns: [],
      rows: [
        { userId: "u2", fields: { "sys:first_name": { label: "Ben" }, "sys:last_name": { label: "King" }, "sys:job": { label: "Backend engineer" } } },
        { userId: "u1", fields: { "sys:first_name": { label: "Anna" }, "sys:last_name": { label: "Lee" }, "sys:office": { label: "Vilnius" } } },
      ],
    };
    expect(drilledPeople(result).map((p) => p.name)).toEqual(["Anna Lee", "Ben King"]);
  });
});
