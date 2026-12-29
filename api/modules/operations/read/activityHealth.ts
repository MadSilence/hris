import { hrisLeaveTypesService } from "@/api/modules/timeOff/leaveTypes/services";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import type { ActivityLogChange, ActivityLogEntry } from "@/models/activityLog";
import { healthDataAllowed, WITHHELD } from "../healthScope";

export type SaidMention = { key: string; name: string | null; gone: boolean };

/** What an entry may say to a model: the parts a leave's name can sit in, each checked. */
export type SaidEntry = {
  what: string;
  objectName: string | null;
  changes: ActivityLogChange[];
  mentions: SaidMention[];
};

/** The words a sick leave goes by where no policy id tells: an old name, a deleted type, the task for a doctor's note. */
const HEALTH_WORDS = /\bsick(?:ness)?\b|\bill(?:ness)?\b|\bdoctor[’'`]?s?\b|\bmedical (?:leave|note|certificate)\b/i;
/** Fields whose value is a leave's name by design; there only a name known to be harmless is said. */
const LEAVE_FIELD = /leave|policy|category/i;
const LEAVE_MODULES = new Set(["TIME_OFF", "SALARY", "ATTENDANCE", "ASSIGNMENTS"]);
const LEAVE_OBJECTS = new Set(["TIME_OFF_POLICY", "LEAVE_TYPE"]);
const POLICY_KEYS = new Set(["policyId", "newPolicyId"]);

const plain = (entry: ActivityLogEntry): SaidEntry => ({
  what: entry.summary ?? entry.actionLabel,
  objectName: entry.objectName,
  changes: entry.changes ?? [],
  mentions: (entry.mentions ?? []).map(({ key, name, gone }) => ({ key, name, gone })),
});

type Known = { harmlessIds: Set<string>; harmless: Set<string>; health: string[] };

const known = async (): Promise<Known> => {
  try {
    const [policies, types] = await Promise.all([hrisTimeOffPoliciesService.list(), hrisLeaveTypesService.list(true)]);
    const sickPolicies = policies.filter((p) => p.leaveTypeCategory === LeaveTypeCategory.Sick);
    const sickTypes = types.filter((t) => t.category === LeaveTypeCategory.Sick);
    const sick = new Set([...sickPolicies, ...sickTypes].map((one) => one.id));
    const all = [...policies, ...types];
    const health = new Set(all.filter((one) => sick.has(one.id)).map((one) => one.name.trim().toLowerCase()));
    return {
      harmlessIds: new Set(all.filter((one) => !sick.has(one.id)).map((one) => one.id)),
      harmless: new Set(all.map((one) => one.name.trim().toLowerCase()).filter((name) => !health.has(name))),
      health: [...health].filter(Boolean),
    };
  } catch {
    // Without the catalogue no leave can be told harmless, so none is named.
    return { harmlessIds: new Set(), harmless: new Set(), health: [] };
  }
};

/**
 * Reads entries for a model, without the name of a health-related leave wherever a line may carry one: the object, a
 * policy it mentions, a value before or after, the sentence. A policy or a type that is gone cannot be told harmless,
 * so it is withheld too.
 */
export const entriesForModel = async (): Promise<(entry: ActivityLogEntry) => SaidEntry> => {
  if (healthDataAllowed()) return plain;
  const { harmlessIds, harmless, health } = await known();
  const telling = (text: string) => HEALTH_WORDS.test(text) || health.some((name) => text.toLowerCase().includes(name));
  const said = <T extends string | null>(text: T): T | typeof WITHHELD => (text !== null && telling(text) ? WITHHELD : text);

  return (entry) => {
    const assigned = entry.metadata?.assignableType === "TIME_OFF_POLICY";
    const isPolicy = (key: string) => POLICY_KEYS.has(key) || (assigned && key === "assignableId");
    const aboutLeave = LEAVE_OBJECTS.has(entry.objectType ?? "");
    const objectWithheld = aboutLeave && !harmlessIds.has(entry.objectId ?? "");
    const line = plain(entry);
    const valueOf = (field: string, value: string | null) => {
      if (value === null) return null;
      if (objectWithheld && /name|description/i.test(field)) return WITHHELD;
      if (!aboutLeave && LEAVE_FIELD.test(field) && LEAVE_MODULES.has(entry.module ?? "") && !harmless.has(value.trim().toLowerCase()) && !isCount(value)) {
        return WITHHELD;
      }
      return said(value);
    };
    return {
      what: said(line.what),
      objectName: objectWithheld && line.objectName !== null ? WITHHELD : said(line.objectName),
      changes: line.changes.map((c) => ({ field: said(c.field), before: valueOf(c.field, c.before), after: valueOf(c.field, c.after) })),
      mentions: (entry.mentions ?? []).map(({ key, id, name, gone }) => ({
        key,
        name: isPolicy(key) && !harmlessIds.has(id) ? WITHHELD : said(name),
        gone,
      })),
    };
  };
};

/** A number, a day or a switch names no leave. */
const isCount = (value: string) => /^[\d.,:\s-]+$|^(?:true|false|@erased)$/i.test(value.trim());
