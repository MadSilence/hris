import { exportFacts } from "./LogsTable";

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
