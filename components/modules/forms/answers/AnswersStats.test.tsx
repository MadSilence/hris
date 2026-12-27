import { render, screen } from "@testing-library/react";
import type { Sending, SendingRow } from "@/models/forms";
import { partialMock } from "@/test/types";
import { AnswersStats } from "./AnswersStats";

const show = (row: Partial<SendingRow>) =>
  render(
    <AnswersStats
      sending={partialMock<Sending>({
        waiting: 2,
        row: partialMock<SendingRow>({ answered: 1, recipients: 3, to: "EVERYONE", sentAt: "2026-11-02T09:00:00Z", dueOn: null, closedAt: null, ...row }),
      })}
    />,
  );

describe("AnswersStats", () => {
  it("shows a dash and says there is no due date", () => {
    show({});
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("No due date")).toBeInTheDocument();
  });

  it("still says when a form without a due date was closed", () => {
    show({ closedAt: "2026-11-20T09:00:00Z" });
    expect(screen.getByText(/^Closed/)).toBeInTheDocument();
    expect(screen.queryByText("No due date")).toBeNull();
  });
});
