import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import type { ActivityLogEntry } from "@/models/activityLog";
import { exportFacts, failureSentence, LogsTable, useSourceLabel } from "./LogsTable";

const chips: Array<{ name: string; avatarUrl?: string | null }> = [];
jest.mock("@/components/modules/settings/shared/UserChip/UserChip", () => ({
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

describe("a line about an erased person", () => {
  const openRow = (metadata: Record<string, unknown>) => {
    render(
      <LogsTable
        items={[entry({ metadata })]}
        isLoading={false} isLoadingMore={false} hasMore={false} onLoadMore={() => {}} query=""
      />,
    );
    fireEvent.click(screen.getByText("Updated a person"));
  };

  it("names the fields and says the values were erased, not that they were empty", () => {
    openRow({ valuesErased: true, changes: { firstName: { old: null, new: null } }, values: { homeCity: null } });

    expect(screen.getByText("First name")).toBeInTheDocument();
    expect(screen.getByText("Home city")).toBeInTheDocument();
    expect(screen.getByText("The values were erased with the person's data.")).toBeInTheDocument();
    expect(screen.queryByText(/valuesErased/)).not.toBeInTheDocument();
  });

  it("leaves a cleared value of anybody else as it was", () => {
    openRow({ changes: { firstName: { old: "Anna", new: null } } });

    expect(screen.getByText("Anna")).toBeInTheDocument();
    expect(screen.queryByText(/were erased/)).not.toBeInTheDocument();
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

  it("reads a process with no label yet as a background process", () => {
    expect(renderHook(() => useSourceLabel()).result.current("SomethingNew")).toBe("a background process");
  });
});
