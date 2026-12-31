import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import type { ActivityLogEntry } from "@/models/activityLog";
import { exportFacts, failureSentence, LogsTable, MENTION_LABELS, useSourceLabel } from "./LogsTable";

const chips: Array<{ name: string; avatarUrl?: string | null }> = [];
jest.mock("@/components/ui/UserChip/UserChip", () => ({
  __esModule: true,
  default: (props: { name: string; avatarUrl?: string | null }) => {
    chips.push(props);
    return null;
  },
}));

const entry = (over: Partial<ActivityLogEntry>): ActivityLogEntry => ({
  id: "r1", createdAt: "2026-12-01T09:00:00", module: null, action: "USER_UPDATED", actionLabel: "Updated a person",
  verb: null, actorUserId: null, actorName: null, actorRole: null, actorType: "USER", source: null,
  impersonatedBy: null, objectType: null, objectId: null, objectName: null, targetUserId: null, targetUserName: null,
  ipAddress: null, userAgent: null, traceId: null, metadata: null, ...over,
});

describe("LogsTable people", () => {
  it("shows the actor's and the person's photos rather than their initials", () => {
    chips.length = 0;
    render(
      <LogsTable
        items={[entry({
          actorUserId: "a", actorName: "Anna Smith", actorAvatarUrl: "/uploads/anna.png",
          targetUserId: "b", targetUserName: "Boris Ivanov", targetAvatarUrl: "/uploads/boris.png",
        })]}
        isLoading={false} isLoadingMore={false} hasMore={false} onLoadMore={() => {}} query=""
      />,
    );
    expect(chips).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "Anna Smith", avatarUrl: "/uploads/anna.png" }),
      expect.objectContaining({ name: "Boris Ivanov", avatarUrl: "/uploads/boris.png" }),
    ]));
  });
});

it("names everybody a line about several people is about, the ones past the first three in the open row", () => {
  chips.length = 0;
  const names = ["Ann Lee", "Bo Kept", "Cy Moss", "Di Fox"];
  show({ actionLabel: "Assigned to several people", targetPeople: names.map((name) => ({ id: name, name, avatarUrl: null })) });
  expect(chips.map((chip) => chip.name)).toEqual(expect.arrayContaining(names.slice(0, 3)));
  expect(screen.getByText("and 1 more person")).toBeInTheDocument();
  if (!screen.queryByText("Ann Lee, Bo Kept, Cy Moss, and Di Fox")) fireEvent.click(screen.getByRole("button", { name: /^Details/ }));
  expect(screen.getByText("Ann Lee, Bo Kept, Cy Moss, and Di Fox")).toBeInTheDocument();
});

it("names a guest who signed by the name the document was sent to", () => {
  chips.length = 0;
  show({ actionLabel: "Signed a document", metadata: { guest: true, signerName: "John Smith" } });
  expect(chips).toEqual([expect.objectContaining({ id: null, name: "John Smith · Guest" })]);
});

describe("the time of a line", () => {
  it("reads a time with no zone as UTC, not as the reader's clock", () => {
    const when = (createdAt: string) => {
      const { container, unmount } = render(
        <LogsTable
          items={[entry({ createdAt })]}
          isLoading={false} isLoadingMore={false} hasMore={false} onLoadMore={() => {}} query=""
        />,
      );
      const text = container.querySelector("tbody td")?.textContent;
      unmount();
      return text;
    };

    expect(when("2026-12-01T09:00:00")).toBe(when("2026-12-01T09:00:00Z"));
  });
});

const show = (over: Partial<ActivityLogEntry>) =>
  render(
    <LogsTable
      items={[entry(over)]}
      isLoading={false} isLoadingMore={false} hasMore={false} onLoadMore={() => {}} query=""
    />,
  );

describe("an opened line", () => {
  it("opens by its button and says so to a screen reader", () => {
    show({ changes: [{ field: "First name", before: "Anna", after: null }] });
    const button = screen.getByRole("button", { name: "Details: Updated a person" });
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("First name")).toBeInTheDocument();
    expect(screen.getByText("First name").closest("div")).toHaveTextContent("First nameAnnaEmpty");
  });

  it("keeps what only support reads under Details, closed", () => {
    show({ actorName: "Anna Smith", objectType: "TEAM", ipAddress: "10.0.0.1", traceId: "trace-1", userAgent: "Mozilla/5.0" });
    fireEvent.click(screen.getByText("Updated a person"));

    const details = screen.getByText("Details").closest("details");
    expect(details).not.toHaveAttribute("open");
    for (const machine of ["USER_UPDATED", "TEAM", "10.0.0.1", "trace-1", "Mozilla/5.0"]) {
      expect(details).toContainElement(screen.getByText(machine));
    }
    expect(details).not.toContainElement(screen.getByText("Anna Smith"));
  });

  it("says a removed value in words, everywhere the row carries it", () => {
    show({
      objectName: "@erased",
      changes: [
        { field: "Home city", before: null, after: "@erased" },
        { field: "Email", before: "@erased", after: "@erased" },
        { field: "Team", before: "Core", after: "Web" },
      ],
      metadata: { valuesErased: true, changes: { homeCity: { old: null, new: "@erased" } }, note: "@erased" },
    });
    fireEvent.click(screen.getByText("Updated a person"));

    expect(screen.getByText("Home city, Email").closest("div")).toHaveTextContent("Home city, EmailRemoved with the person's data");
    expect(screen.getAllByText("Removed with the person's data")).toHaveLength(2);
    expect(screen.getByText(/"note": "Removed with the person's data"/)).toBeInTheDocument();
    expect(screen.queryByText(/@erased|valuesErased/)).not.toBeInTheDocument();
  });
});

describe("lines said in a sentence", () => {
  it("says a salary change, a row a part", () => {
    show({
      module: "SALARY", actionLabel: "Changed a salary",
      changes: [{ field: "Amount", before: "6170 EUR", after: "5600 EUR" }],
      metadata: {
        amount: "5600", currency: "EUR", basis: "MONTH", effectiveFrom: "2026-12-26", reason: "CORRECTION", percent: "-9.2",
        previous: { amount: "6170", currency: "EUR", basis: "MONTH" },
      },
    });
    fireEvent.click(screen.getByText("Changed a salary"));
    expect(screen.getByText("Monthly salary").closest("div")).toHaveTextContent("Monthly salary€6,170€5,600−9.2%");
    expect(screen.getByText("Applies from").closest("div")).toHaveTextContent("26 Dec");
    expect(screen.getByText("Reason").closest("div")).toHaveTextContent("ReasonCorrection");
    expect(screen.queryByText("Amount")).toBeNull();
    expect(screen.queryByText(/"amount"/)).toBeNull();
  });

  it("says a first salary with nothing before it", () => {
    show({ module: "SALARY", actionLabel: "Changed a salary", metadata: { amount: "20", currency: "EUR", basis: "HOUR", effectiveFrom: "2026-12-26" } });
    fireEvent.click(screen.getByText("Changed a salary"));
    expect(screen.getByText("Hourly pay").closest("div")).toHaveTextContent(/^Hourly pay€20$/);
  });

  it("says what went with a deleted profile, with no counts left as JSON", () => {
    show({
      actionLabel: "Deleted a person", summary: "Deleted Former employee 3F2A's profile · 17 fields",
      metadata: { name: "@erased", fieldValuesDeleted: 17, notesDeleted: 0 },
    });
    const line = screen.getByText("Deleted Former employee 3F2A's profile · 17 fields");
    fireEvent.click(line);
    expect(screen.queryByText(/notesDeleted/)).toBeNull();
  });
});

describe("who did it", () => {
  const names = () => chips.map((chip) => chip.name);
  beforeEach(() => {
    chips.length = 0;
  });

  it("names both people when somebody was logged in as another", () => {
    show({ actorUserId: "a", actorName: "Anna Smith", impersonatedBy: "o", impersonatedByName: "Olga Owner" });
    expect(screen.getByText("Olga Owner as Anna Smith")).toBeInTheDocument();
    expect(names()).toEqual([]);
  });

  it("says a line came through an outside assistant", () => {
    show({ actorUserId: "a", actorName: "Anna Smith", via: "mcp" });
    expect(screen.getByText("through an outside AI assistant")).toBeInTheDocument();
  });

  it("calls the identity provider by what it is, not a deleted person", () => {
    show({ actorType: "INTEGRATION", source: "SCIM scim_7f" });
    expect(screen.getByText("The identity provider")).toBeInTheDocument();
    expect(names()).toEqual([]);
  });

  it("does not call somebody nobody recognised deleted", () => {
    show({ actorType: "USER" });
    expect(names()).toEqual(["Unknown person"]);
  });
});

describe("exportFacts", () => {
  it("reads an export's format, its main rows and the other sheets in file order", () => {
    expect(exportFacts({ format: "XLSX", rows: 4, sheets: { permissions: 120, assignedPeople: 9 } })).toEqual({
      format: "XLSX",
      rows: 4,
      sheets: [["permissions", 120], ["assignedPeople", 9]],
    });
  });

  it("is an export without other sheets when the file had one", () => {
    expect(exportFacts({ format: "CSV", rows: 0 })).toEqual({ format: "CSV", rows: 0, sheets: [] });
  });

  it("is nothing for a row that is not an export", () => {
    expect(exportFacts({ policyId: "p", changes: {} })).toBeNull();
    expect(exportFacts({ format: "CSV" })).toBeNull();
  });
});

describe("failureSentence", () => {
  it("says a refusal in the catalogue's words when the row carries its code", () => {
    expect(failureSentence({ errorCode: "AUTH00002", error: "Too many failed attempts…" })).toBe(
      "Too many failed attempts. Try again in 30 minutes.",
    );
  });

  it("says a held answer's refusal with its values", () => {
    expect(failureSentence({ failureCode: "DEPT017", failureParams: ["Sales"] })).toBe(
      "The department above it is archived: Sales. Choose where this one goes.",
    );
  });

  it("falls back to the recorded text for a failure that was not a refusal", () => {
    expect(failureSentence({ error: "Connection refused" })).toBe("Connection refused");
  });

  it("says nothing for a row that did not fail", () => {
    expect(failureSentence({ format: "XLSX" })).toBeNull();
  });
});

describe("useSourceLabel", () => {
  it("names a background process in words, not by its class", () => {
    const label = renderHook(() => useSourceLabel()).result.current;
    expect(label("ScheduledChangeScheduler")).toBe("the scheduler");
    expect(label("CompanySetupRunner")).toBe("the company setup");
  });

  it("has words for every process the backend names", () => {
    const backend = path.join(process.cwd(), "..", "hris-api", "src", "main", "java");
    if (!fs.existsSync(backend)) return;
    const label = renderHook(() => useSourceLabel()).result.current;
    const sources = new Set<string>();
    for (const file of fs.readdirSync(backend, { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".java")) continue;
      const text = fs.readFileSync(path.join(backend, file), "utf8");
      // A job's own name is its source, unless a second name is given.
      const named = /(?:SystemActorContext\.(?:run|call)|\.runAsSystem)\("([^"]+)"(?:, "([^"]+)")?/g;
      for (const [, job, source] of text.matchAll(named)) sources.add(source ?? job);
      if (/(?:SystemActorContext\.(?:run|call)|\.runAsSystem)\(SOURCE/.test(text)) {
        const own = /String SOURCE = "([^"]+)"/.exec(text);
        if (own) sources.add(own[1]);
      }
    }

    expect(sources.size).toBeGreaterThan(40);
    expect([...sources].filter((source) => label(source) === "a background process")).toEqual([]);
  });

  it("reads a process with no label yet as a background process", () => {
    expect(renderHook(() => useSourceLabel()).result.current("SomethingNew")).toBe("a background process");
  });
});

describe("the labels of what a line mentions", () => {
  it("has words for every reference the backend names", () => {
    const names = path.join(
      process.cwd(), "..", "hris-api", "src", "main", "java", "com", "example", "core", "entities", "activity", "ActivityNames.java",
    );
    if (!fs.existsSync(names)) return;
    const keys = [...fs.readFileSync(names, "utf8").matchAll(/Map\.entry\("(\w+)", Kind\./g)].map(([, key]) => key);

    expect(keys.length).toBeGreaterThan(30);
    expect(keys.filter((key) => !(key in MENTION_LABELS))).toEqual([]);
  });

  it("words a mention in an opened line", () => {
    show({ mentions: [{ key: "delegateUserId", id: "u1", name: "Anna Smith", gone: false }] });
    fireEvent.click(screen.getByRole("button", { name: "Details: Updated a person" }));
    expect(screen.getByText("Approves instead")).toBeInTheDocument();
  });
});
