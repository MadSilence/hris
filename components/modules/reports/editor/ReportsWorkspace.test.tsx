import { act, render } from "@testing-library/react";
import { ReportsWorkspace } from "./ReportsWorkspace";

type EditorProps = { open: boolean; onSaved?: (id: string) => void; onClose: () => void };
const editors: EditorProps[] = [];

jest.mock("next/navigation", () => ({
  usePathname: () => "/reports",
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams("draft=k1"),
}));
jest.mock("@/lib/reportDraftHandoff", () => ({
  readReportDraft: () => ({ name: "People by office", definition: { measures: [] } }),
}));
jest.mock("../hooks", () => ({ useReportTemplates: () => ({ data: [] }) }));
jest.mock("../ready", () => ({ useReadyReports: () => [] }));
jest.mock("./NewReport", () => ({ useCanMakeReports: () => true }));
jest.mock("../window/ReportWindow", () => ({ ReportWindowHost: () => null }));
jest.mock("./ReportEditor", () => ({
  ReportEditor: (props: EditorProps) => {
    editors.push(props);
    return null;
  },
}));

describe("a report drafted in the chat", () => {
  it("once saved, opens the saved report with the drafted address gone from the way back", () => {
    window.history.replaceState(null, "", "/reports?draft=k1");
    render(
      <ReportsWorkspace>
        <span />
      </ReportsWorkspace>,
    );
    const draft = editors.filter((e) => e.open).at(-1);
    expect(draft).toBeDefined();

    const back = jest.spyOn(window.history, "back").mockImplementation(() => undefined);
    act(() => {
      draft?.onSaved?.("r1");
      draft?.onClose();
    });
    expect(window.location.pathname).toBe("/reports/r1");

    // The window returns where it was opened from: going back must not land on the draft again.
    back.mockRestore();
    window.history.back();
    return new Promise<void>((resolve) =>
      window.addEventListener(
        "popstate",
        () => {
          expect(window.location.search).toBe("");
          resolve();
        },
        { once: true },
      ),
    );
  });
});
