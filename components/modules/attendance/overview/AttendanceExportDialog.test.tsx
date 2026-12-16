import { render, screen } from "@testing-library/react";
import { AttendanceExportDialog } from "./AttendanceExportDialog";

jest.mock("@/components/modules/attendance/hooks", () => ({
  useAttendanceExportPreview: () => ({ data: undefined, isLoading: true, error: null, refetch: jest.fn() }),
}));

describe("AttendanceExportDialog", () => {
  it("keeps the loading line out of a paragraph, where a block element is invalid", () => {
    render(
      <AttendanceExportDialog
        open
        onClose={jest.fn()}
        period={{ from: "2026-12-01", to: "2026-12-31" }}
        query=""
        filters={[]}
        viewName="Everyone"
      />,
    );

    const skeleton = screen.getByRole("dialog").querySelector('[data-slot="skeleton"]');
    expect(skeleton).not.toBeNull();
    expect(skeleton?.closest("p")).toBeNull();
  });
});
