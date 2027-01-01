import { render, screen } from "@testing-library/react";
import type { TimeOffNoteDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { LeaveNote } from "./LeaveNote";

jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-02" }));

const note: TimeOffNoteDTO = {
  state: "WAITING", fromDay: 3, askedOn: "2026-12-02", taskId: "t1", uploadedAt: null, documentId: null, documentName: null,
};
const show = (over: Partial<TimeOffNoteDTO>, own: boolean) =>
  render(<LeaveNote note={{ ...note, ...over }} userId="u1" own={own} firstName="Rūta" policyName="Sick leave" />);

describe("LeaveNote", () => {
  it("lets the person upload it, on their Documents tab", () => {
    show({}, true);
    expect(screen.getByText("Needed from day 3 of your Sick leave.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Upload" })).toHaveAttribute("href", "/organization/people/u1/documents?request=t1");
  });

  it("only tells anybody else that it waits", () => {
    show({}, false);
    expect(screen.getByText("Not uploaded yet. We asked Rūta on Wed, 2 Dec.")).toBeInTheDocument();
    expect(screen.getByText("Waiting")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("names the file only for whoever may open it", () => {
    const { unmount } = show({ state: "UPLOADED", uploadedAt: "2026-12-03T09:00:00Z", documentId: "d1", documentName: "Note.pdf" }, false);
    expect(screen.getByRole("link", { name: "Note.pdf" })).toBeInTheDocument();
    unmount();
    show({ state: "UPLOADED", uploadedAt: "2026-12-03T09:00:00Z" }, false);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Doctor’s note")).toBeInTheDocument();
  });
});
