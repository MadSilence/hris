import { render, screen } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { EditorSettingsPanel } from "./EditorSettingsPanel";
import { emptySettings } from "./editorModel";
import { useEditorWords } from "./useEditorWords";

jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));

const TODAY = "2026-12-23";
const Panel = ({ base }: { base: ReportDefinition | null }) => (
  <EditorSettingsPanel
    settings={emptySettings(TODAY)}
    facts={null}
    datasets={[]}
    charts={["TABLE"]}
    chart="TABLE"
    words={useEditorWords([])}
    today={TODAY}
    onMeasure={jest.fn()}
    onChange={jest.fn()}
    base={base}
  />
);
const whatToCount = () => screen.getByRole("combobox", { name: "What to count" });
const reads = (words: string) => expect((whatToCount() as HTMLInputElement).value || whatToCount().textContent).toBe(words);

describe("EditorSettingsPanel", () => {
  it("a list says it is one, and offers no split and no chart", () => {
    render(<Panel base={partialMock<ReportDefinition>({ shape: "TABLE" })} />);
    reads("A list of people");
    expect(screen.queryByText("Split by")).not.toBeInTheDocument();
    expect(screen.queryByText("Chart")).not.toBeInTheDocument();
  });

  it("a list of changes is named as such", () => {
    render(<Panel base={partialMock<ReportDefinition>({ shape: "CHANGES" })} />);
    reads("A list of changes");
  });

  it("a blank report asks what to count and has its split", () => {
    render(<Panel base={null} />);
    expect(screen.getByText("Split by")).toBeInTheDocument();
    expect(screen.queryByText("A list of people")).not.toBeInTheDocument();
  });
});
