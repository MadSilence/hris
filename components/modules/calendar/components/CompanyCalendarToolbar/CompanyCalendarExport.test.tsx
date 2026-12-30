import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CompanyCalendarExport } from "@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarExport";
import { triggerExportPostDownload } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";

jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: ({ children }: { children: ReactNode }) => children }));
jest.mock("@/components/modules/settings/shared/ExportDataModal/triggerExportDownload", () => ({ triggerExportPostDownload: jest.fn() }));
jest.mock("@/components/modules/settings/shared/ExportDataModal", () => ({
  ExportDataForm: ({ onSubmitAction }: { onSubmitAction: (values: { format: "csv" }) => void }) => (
    <button type="button" onClick={() => onSubmitAction({ format: "csv" })}>go</button>
  ),
}));

it("asks for the people off that day alone when the board shows only them", async () => {
  render(<CompanyCalendarExport from="2026-12-01" to="2026-12-31" filters={[]} offOn="2026-12-21" />);
  fireEvent.click(screen.getByRole("button"));
  fireEvent.click(await screen.findByText("go"));
  await waitFor(() =>
    expect(triggerExportPostDownload).toHaveBeenCalledWith("/api/calendar/company/export", "csv", expect.objectContaining({ offOn: "2026-12-21" })),
  );
});

it("asks for the one person whose board it is", async () => {
  render(<CompanyCalendarExport from="2026-12-01" to="2026-12-31" filters={[]} person="p-ruta" />);
  fireEvent.click(screen.getByRole("button"));
  fireEvent.click(await screen.findByText("go"));
  await waitFor(() =>
    expect(triggerExportPostDownload).toHaveBeenLastCalledWith("/api/calendar/company/export", "csv", expect.objectContaining({ personId: "p-ruta" })),
  );
});
