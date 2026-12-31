import { fireEvent, render, screen } from "@testing-library/react";
import type { ReportResult } from "@/api/modules/reports/dto";
import { peopleTableHref } from "@/components/modules/organization/components/PeopleViews/utils/peopleTableHref";
import { drilledPeople, PEOPLE_PAGE, PeopleBehindNumber, peopleListDefinition, type DrilledPerson } from "./ReportPeopleView";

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
        drilldown={{ total: 2, filters }}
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

  it("lists everyone with no Showing line, and asks for the next page near the end", () => {
    const onMore = jest.fn();
    render(
      <PeopleBehindNumber
        group="Engineering"
        line="Headcount · today"
        drilldown={{ total: 640, filters }}
        people={people}
        isLoading={false}
        hasMore
        onMore={onMore}
        onBack={() => undefined}
      />,
    );
    expect(screen.getByText("640 people in Engineering")).toBeInTheDocument();
    expect(screen.queryByText(/Showing/)).not.toBeInTheDocument();
    // jsdom lays nothing out: the list fills no height, so the next page is asked for at once.
    expect(onMore).toHaveBeenCalled();
  });

  it("keeps a past or bucketed cell a fixed list — no Open in People", () => {
    render(
      <PeopleBehindNumber
        group="2–4 y"
        line="People by tenure · today"
        drilldown={{ total: 640 }}
        people={people}
        isLoading={false}
        onBack={() => undefined}
      />,
    );
    expect(screen.queryByRole("link", { name: "Open in People" })).not.toBeInTheDocument();
  });

  it("asks for the people by id, leavers included, a page at a time, and keeps the pages' order", () => {
    const definition = peopleListDefinition(["u1", "u2"]);
    expect(definition.population).toEqual({ filters: [{ field: "sys:person", op: "in", values: ["u1", "u2"] }], includeInactive: true });
    expect(definition.limit).toBe(PEOPLE_PAGE);
    const result: ReportResult = {
      shape: "TABLE",
      columns: [],
      rows: [
        { userId: "u2", fields: { "sys:first_name": { label: "Ben" }, "sys:last_name": { label: "King" }, "sys:job": { label: "Backend engineer" } } },
        { userId: "u1", fields: { "sys:first_name": { label: "Anna" }, "sys:last_name": { label: "Lee" }, "sys:office": { label: "Vilnius" } } },
      ],
    };
    expect(drilledPeople([result, { ...result, rows: [{ userId: "u3", fields: { "sys:first_name": { label: "Abe" } } }] }]).map((p) => p.name)).toEqual([
      "Ben King",
      "Anna Lee",
      "Abe",
    ]);
  });
});
