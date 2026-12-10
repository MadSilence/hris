import { ForbiddenError } from "@/components/clients/exceptions";
import { automationCatalogFixture } from "@/test/fixtures/automationCatalog";

const catalog = jest.fn();
jest.mock("@/api/modules/automations/services", () => ({
  hrisApiAutomationsService: { catalog: (...args: unknown[]) => catalog(...args) },
}));

import { runOperation } from "../registry";

describe("get_automation_catalog", () => {
  beforeEach(() => catalog.mockReset());

  it("gives the whole catalogue with names beside ids, a system field named by its key", async () => {
    const fixture = automationCatalogFixture();
    catalog.mockResolvedValue(fixture);
    const result = (await runOperation("mcp", "get_automation_catalog", {})) as Record<string, unknown>;
    expect(result.triggers).toEqual(fixture.triggers);
    expect(result.actions).toEqual(fixture.actions);
    expect(result.dateFields).toContainEqual({ id: "HIRE_DATE", name: "HIRE_DATE" });
    expect(result.dateAttributes).toEqual([{ id: "a-visa", name: "Visa expires" }]);
    expect(result.changeableFields).toHaveLength(fixture.changeableFields.length);
    expect(result.roles).toEqual([
      { id: "r-mkt", name: "Marketing lead" },
      { id: "r-hr", name: "Admin" },
    ]);
    expect(result.events).toContainEqual({
      id: "TIME_OFF_REQUESTED",
      family: "TIME_OFF",
      fields: ["days", "leaveType"],
      recipientKinds: expect.any(Array),
    });
  });

  it("answers a refusal as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    catalog.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(await runOperation("mcp", "get_automation_catalog", {})).toMatchObject({ error: { code: "E00403" } });
  });
});
