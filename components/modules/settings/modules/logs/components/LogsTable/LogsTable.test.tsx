import { renderHook } from "@testing-library/react";
import { withTestLocale } from "@/test/nextIntl";
import { exportFacts, failureSentence, useSourceLabel } from "./LogsTable";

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

describe("failureSentence (WALK_QUESTIONS § 58)", () => {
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

describe("useSourceLabel (walk of 2026-12-05)", () => {
  it("names a background process in words, not by its class", () => {
    const label = renderHook(() => useSourceLabel()).result.current;
    expect(label("ScheduledChangeScheduler")).toBe("the scheduler");
    expect(label("CompanySetupRunner")).toBe("the company setup");
  });

  it("reads a process with no label yet as a background process", () => {
    expect(renderHook(() => useSourceLabel()).result.current("SomethingNew")).toBe("a background process");
  });

  it("speaks Russian in a Russian company", () => {
    const label = withTestLocale("ru", () => renderHook(() => useSourceLabel()).result.current);
    expect(withTestLocale("ru", () => label("ScheduledChangeScheduler"))).toBe("планировщик");
  });
});
