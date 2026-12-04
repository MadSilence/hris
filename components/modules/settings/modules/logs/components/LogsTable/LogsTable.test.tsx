import { exportFacts, failureSentence } from "./LogsTable";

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
