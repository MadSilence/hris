import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CompanyCalendarExport } from "@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarExport";
import { triggerExportPostDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";

jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: ({ children }: { children: ReactNode }) => children }));
jest.mock("@/components/ui/ExportDataModal/triggerExportDownload", () => ({ triggerExportPostDownload: jest.fn() }));
jest.mock("@/components/ui/ExportDataModal", () => ({
  ExportDataForm: ({ onSubmitAction, includedText }: { onSubmitAction: (values: { format: "csv" }) => void; includedText: string }) => (
    <>
      <p>{includedText}</p>
      <button type="button" onClick={() => onSubmitAction({ format: "csv" })}>go</button>
    </>
  ),
}));

it("writes the days as the reader's dates", async () => {
  render(<CompanyCalendarExport from="2031-12-01" to="2031-12-31" filters={[]} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(/^Included: 1 Dec 2031 – 31 Dec 2031,/)).toBeInTheDocument();
});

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
