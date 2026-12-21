import { render, screen } from "@testing-library/react";
import type { QuestionSummary } from "@/models/forms";
import { QuestionCard, starFill } from "./QuestionCard";

const question = (over: Partial<QuestionSummary>): QuestionSummary => ({
  questionId: "q1",
  type: "SCALE",
  label: "How is your first month going?",
  answers: 96,
  counts: [
    { answer: "1", count: 3 },
    { answer: "2", count: 8 },
    { answer: "3", count: 21 },
    { answer: "4", count: 41 },
    { answer: "5", count: 23 },
  ],
  average: 3.8,
  lowest: null,
  highest: null,
  samples: null,
  ...over,
});

const noop = () => undefined;

describe("starFill", () => {
  it("fills whole stars up to the average and part of the next", () => {
    expect([0, 1, 2, 3, 4].map((i) => Math.round(starFill(3.8, i) * 100) / 100)).toEqual([1, 1, 1, 0.8, 0]);
  });
});

describe("QuestionCard", () => {
  it("draws a stars question as stars, with its average and the type line", () => {
    render(<QuestionCard q={question({ scaleStyle: "STARS" })} sendingId="s1" onSeeAll={noop} />);
    expect(screen.getByText("Stars · 96 answers")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "3.8 of 5 stars" })).toBeInTheDocument();
  });

  it("draws a numbers scale without stars", () => {
    render(<QuestionCard q={question({ scaleStyle: "NUMBERS" })} sendingId="s1" onSeeAll={noop} />);
    expect(screen.getByText("Scale 1 to 5 · 96 answers")).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /stars/ })).not.toBeInTheDocument();
  });

  it("puts Yes's share in the middle of the yes/no ring", () => {
    render(
      <QuestionCard
        q={question({
          type: "YES_NO",
          label: "Do you have what you need?",
          average: null,
          counts: [
            { answer: "YES", count: 78 },
            { answer: "NO", count: 18 },
          ],
        })}
        sendingId="s1"
        onSeeAll={noop}
      />,
    );
    expect(screen.getAllByText("81%")).toHaveLength(2);
    expect(screen.getAllByText("Yes")).toHaveLength(2);
  });
});
