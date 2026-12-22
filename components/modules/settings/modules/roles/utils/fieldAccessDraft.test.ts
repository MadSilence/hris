import {
  buildFieldAccessBody, buildFieldAccessPayload, draftFromRows, enforceHierarchy, FIELD_SCOPES, keptFromRows,
} from "./fieldAccessDraft";
import type { FieldDTO } from "@/models/user/fields";
import { AttributeType } from "@/models/attribute";
import { partialMock } from "@/test/types";

const field = (id: string, configurable = true): FieldDTO =>
  partialMock<FieldDTO>({ id, key: id, label: id, type: AttributeType.TEXT, configurable });

describe("buildFieldAccessBody", () => {
  it("sends the rows together with the version the matrix was loaded with", () => {
    const body = buildFieldAccessBody(
      { "sys:first_name": { SELF: "EDIT", DIRECT_REPORTS: "VIEW", ALL_REPORTS: "NONE", COMPANY: "NONE" } },
      [field("sys:first_name"), field("sys:locked", false)],
      3,
    );

    // Exact: this is the whole PUT body, and the backend refuses a property it does not declare.
    expect(body).toStrictEqual({
      fields: [
        { fieldId: "sys:first_name", viewScopes: ["DIRECT_REPORTS"], editScopes: ["SELF"], manageScopes: [] },
      ],
      version: 3,
    });
  });
});

describe("the scopes the editor shows and keeps", () => {
  const fields = [field("sys:hire_date")];

  it("offers Everybody below, and Whole company lifts it", () => {
    expect(FIELD_SCOPES).toContain("ALL_REPORTS");
    const cell = enforceHierarchy({ SELF: "NONE", DIRECT_REPORTS: "NONE", ALL_REPORTS: "NONE", COMPANY: "VIEW" });
    expect(cell.ALL_REPORTS).toBe("VIEW");
    expect(enforceHierarchy({ ...cell, COMPANY: "NONE", ALL_REPORTS: "EDIT" }).DIRECT_REPORTS).toBe("EDIT");
  });

  it("saves a scope it has no column for back as it came", () => {
    const rows = [{ fieldId: "sys:hire_date", viewScopes: ["MY_DEPARTMENT", "ALL_REPORTS"], editScopes: [], manageScopes: [] }];
    const draft = draftFromRows(rows);
    expect(draft["sys:hire_date"].ALL_REPORTS).toBe("VIEW");
    expect(buildFieldAccessPayload(draft, fields, keptFromRows(rows))).toEqual([
      { fieldId: "sys:hire_date", viewScopes: ["MY_DEPARTMENT", "ALL_REPORTS"], editScopes: [], manageScopes: [] },
    ]);
  });
});
