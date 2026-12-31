/**
 * Lists the web keeps beside the server's: the built-in fields by name, and which types and references a screen
 * offers. They are read from the server's own sources, so the check is skipped, by name, where there is no checkout.
 */
import fs from "fs";
import path from "path";

import { REASON_KEY } from "@/components/audience/assignment/assignmentSkips";
import { BULK_ASSIGNABLE_SOURCES } from "@/components/modules/organization/components/BulkEdit/utils/bulkEditFields";
import { CAN_WAIT } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/SystemField/systemDraft";
import { BUILT_IN } from "@/components/modules/settings/modules/profileFields/fieldKinds";
import { ATTRIBUTE_TYPES_UNIQUE } from "@/models/attribute/attributeTypeMeta";
import { OBJECT_SUBFIELD_TYPES } from "@/models/attribute/objectFields";
import { SYSTEM_FIELD_KEYS } from "@/models/user/fieldLabels";
import { REFERENCE_VALUE_SOURCES } from "@/models/user/fields";
import access from "@/messages/en/access.json";

const SERVER = path.resolve(__dirname, "../../hris-api/src/main/java/com/example");
const besideBackend = fs.existsSync(SERVER);
const java = (file: string) => (besideBackend ? fs.readFileSync(path.join(SERVER, file), "utf8") : "");

const found = (source: string, pattern: RegExp) => [...source.matchAll(pattern)].map((m) => m[1]);
const between = (source: string, from: string, to: string) => {
  const start = source.indexOf(from);
  return start < 0 ? "" : source.slice(start, source.indexOf(to, start));
};
const sorted = (list: Iterable<string>) => [...list].sort();

(besideBackend ? describe : describe.skip)("lists kept beside the server's (needs hris-api beside hris)", () => {
  const registry = java("security/access/FieldRegistry.java");
  const constants = Object.fromEntries(
    [...registry.matchAll(/String (\w+)\s*=\s*"(sys:\w+)"/g)].map((m) => [m[1], m[2]]),
  );
  /** Every built-in field of the registry, with the English it is given there. */
  const fields = new Map(
    [...registry.matchAll(/SystemField\.\w+\(\s*("sys:\w+"|[A-Z_]+),\s*"\w+",\s*"([^"]+)"/g)]
      .map((m) => [m[1].startsWith('"') ? m[1].slice(1, -1) : constants[m[1]], m[2]]),
  );

  it("names every built-in field, in the words the server has for it", () => {
    const words = access.systemFields as Record<string, string>;
    const named = Object.entries(SYSTEM_FIELD_KEYS).map(([id, key]) => [id, words[key.split(".")[1]]]);
    expect(fields.size).toBeGreaterThan(20);
    expect(Object.fromEntries(named)).toEqual(Object.fromEntries(fields));
  });

  it("draws in the profile's settings only fields that have a name", () => {
    expect(Object.keys(BUILT_IN).filter((id) => id.startsWith("sys:") && !fields.has(id))).toEqual([]);
  });

  it("reads references from the same catalogues", () => {
    const sources = found(between(registry, "enum RefSource", "private final"), /[A-Z_]+\("(\w+)"\)/g);
    expect(sorted(REFERENCE_VALUE_SOURCES)).toEqual(sorted(sources));
  });

  it("lets the same built-in fields wait for approval", () => {
    const waiting = found(between(registry, "MAY_WAIT = Set.of(", ")"), /\b([A-Z_]+)\b/g)
      .filter((name) => name in constants).map((name) => constants[name]);
    expect(sorted(Object.keys(CAN_WAIT))).toEqual(sorted(waiting));
  });

  it("offers uniqueness for the types the server keeps unique", () => {
    const types = between(java("entities/AttributeType.java"), "enum AttributeType", ";");
    const unique = types.split(/\n(?=\s*[A-Z_]+\()/).filter((entry) => /\bBE_UNIQUE\b/.test(entry))
      .map((entry) => /^\s*([A-Z_]+)\(/m.exec(entry)?.[1] ?? entry);
    expect(sorted(ATTRIBUTE_TYPES_UNIQUE)).toEqual(sorted(unique));
  });

  it("offers inside a group the types the server takes there", () => {
    const types = found(between(java("features/profileFields/service/GroupFieldsSchema.java"), "TYPES = Set.of(", ")"), /"(\w+)"/g);
    expect(sorted(OBJECT_SUBFIELD_TYPES)).toEqual(sorted(types));
  });

  it("offers for many people the references the server gives to many", () => {
    const types = found(between(java("features/bulkedit/service/BulkEditService.java"), "ASSOCIATION_TYPES", ".collect("), /AssignableType\.(\w+)/g);
    const code = (type: string) => found(registry, new RegExp(`\\b${type === "LEGAL_ENTITY" ? "LEGAL_ENTITIES" : `${type}S`}\\("(\\w+)"\\)`, "g"))[0];
    expect(sorted(Object.keys(BULK_ASSIGNABLE_SOURCES))).toEqual(sorted(types.map(code)));
  });

  it("has words for every reason somebody is passed over", () => {
    const reasons = found(
      java("entities/assignment/AssignmentSkipReason.java").replace(/\/\*[\s\S]*?\*\//g, "").split("{")[1] ?? "", /\b([A-Z_]+)\b/g);
    const leadsIt = found(java("features/automations/engine/AutomationStepExecutor.java"), /String LEADS_IT = "(\w+)"/g);
    expect(sorted(Object.keys(REASON_KEY))).toEqual(sorted([...reasons, ...leadsIt]));
  });
});
