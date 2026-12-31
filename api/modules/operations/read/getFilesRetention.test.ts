/**
 * @jest-environment node
 */
const settings = jest.fn();
jest.mock("@/api/modules/leaverRetention/services", () => ({ hrisLeaverRetentionService: { settings: () => settings() } }));

import { ForbiddenError } from "@/components/clients/exceptions";
import { isOperationError, runOperation } from "../registry";

it("says the company's own number of years and where it is set", async () => {
  settings.mockResolvedValue({ years: 6, dueCount: 2, version: "v" });
  expect(await runOperation("panel", "get_files_retention", {})).toMatchObject({ yearsAfterLastDay: 6, dueNow: 2, link: "/settings/people/data-privacy" });
});

it("tells a reader without the right nothing but the refusal", async () => {
  settings.mockRejectedValue(new ForbiddenError());
  const out = await runOperation("panel", "get_files_retention", {});
  expect(isOperationError(out)).toBe(true);
  expect(JSON.stringify(out)).not.toMatch(/years/);
});
