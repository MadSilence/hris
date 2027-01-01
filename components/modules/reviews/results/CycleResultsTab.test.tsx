import { render, screen } from "@testing-library/react";

import { CycleResultsTab } from "./CycleResultsTab";

const mockResults = {
  data: {
    people: 2,
    byKind: [],
    byDepartment: [
      { department: "Design", people: 1, total: 1, submitted: 1, shared: 0 },
      { department: null, people: 1, total: 1, submitted: 0, shared: 0 },
    ],
    scale: [{ value: 1, label: "Fine" }],
    ratingsHidden: 0,
    overall: { label: null, counts: [2], rated: 2, average: 1 },
    ratingsByDepartment: [
      { label: "Design", counts: [1], rated: 1, average: 1 },
      { label: null, counts: [1], rated: 1, average: 1 },
    ],
    byManager: [],
  },
  error: null,
};
jest.mock("@/components/modules/reviews/hooks", () => ({ useCycleResults: () => mockResults }));

describe("CycleResultsTab", () => {
  it("names the people in no department, in the completion and in the ratings", () => {
    render(<CycleResultsTab cycleId="c" cycleName="Spring" canExport={false} />);

    expect(screen.getByRole("cell", { name: "No department" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "No department" })).toBeInTheDocument();
  });
});
