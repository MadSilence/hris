import { render, screen } from "@testing-library/react";
import type { SendingRow } from "@/models/forms";
import { SentRow } from "./SentRow";

const row = (over: Partial<SendingRow>): SendingRow => ({
  id: "s",
  formId: "f",
  name: "Personal details update",
  repeated: false,
  look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
  to: "EVERYONE",
  person: null,
  label: null,
  recipients: 1,
  answered: 0,
  dueOn: null,
  sentAt: "2026-12-10T09:00:00Z",
  closedAt: null,
  anonymous: false,
  remindable: 1,
  fromProcess: false,
  ...over,
});

const renderRow = (r: SendingRow) =>
  render(
    <ul>
      <SentRow
        row={r}
        name={r.name}
        status={{ kind: "OPEN" }}
        formatDate={(iso) => iso}
        canEdit
        onOpen={() => undefined}
        onRemind={() => undefined}
        onClose={() => undefined}
      />
    </ul>,
  );

describe("SentRow", () => {
  it("says a sending came from a process", () => {
    renderRow(row({ fromProcess: true }));
    expect(screen.getByText(/From a process/)).toBeInTheDocument();
  });

  it("says nothing of the kind for one somebody sent", () => {
    renderRow(row({}));
    expect(screen.queryByText(/From a process/)).toBeNull();
  });
});
