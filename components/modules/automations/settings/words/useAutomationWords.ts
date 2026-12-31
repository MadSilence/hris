"use client";

import { useTranslations } from "next-intl";
import useSWR from "swr";
import { internalApiClient } from "@/components/clients/apiClient";
import type { User } from "@/models/user/User";
import type { AutomationDefinition } from "@/models/automations";
import { flatten } from "../../model/tree";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { useReferenceOptions, type ReferenceOption } from "@/components/hooks/useReferenceOptions";
import { useUserFields } from "@/components/hooks/useUserFields";
import { REFERENCE_RESOURCE } from "@/components/audience/fieldCatalog";
import { getCatalogOptions, isManagedCatalogType } from "@/models/attribute/managedCatalogs";
import { isReferenceField, type FieldDTO, type FilterDTO, type ReferenceValueSource } from "@/models/user/fields";
import { useDisplayLanguage, useDisplayLocale, useShortDates, useDateFormatter } from "@/lib/date";
import { useAutomationCatalog } from "../../hooks";
import { useFormsById } from "@/components/modules/forms/hooks";
import type { AutomationCatalog } from "@/models/automations";
import { changeableFieldLabel } from "../triggers/FieldChangeFields";
import { useFillableLabel } from "../steps/WaitFields";
import { usePlaceholderLabel } from "../tokens/TokenTextField";
import { unknownField } from "../conditions/ConditionSummary";
import { eventValueLabel, useEventFieldLabel } from "../conditions/EventConditionBuilder";
import { automationWords, type NameBook } from "./automationWords";
import { displayName } from "@/models/user/personName";
import { useRelativeDateWords } from "@/components/audience/hooks/useRelativeDateWords";

const ASSIGNABLE_SOURCE: Record<string, ReferenceValueSource> = {
  ROLE: "roles",
  TEAM: "teams",
  DEPARTMENT: "departments",
  LEGAL_ENTITY: "legalEntities",
  OFFICE: "offices",
  JOB: "jobs",
  TIME_OFF_POLICY: "policies",
};

const EMPTY_CATALOG: AutomationCatalog = {
  triggers: [],
  dateFields: [],
  dateAttributes: [],
  changeableFields: [],
  actions: [],
  assignableTypes: [],
  placeholders: [],
  recipientKinds: [],
  roles: [],
  defaultLateWindowDays: 30,
  events: [],
  processTemplates: [],
  reviewForms: [],
  watchedFields: [],
  fillableFields: [],
};

/**
 * Every reference catalogue the words may name, each read only when the reader may see it (cached, shared). `read` says
 * which were: only there does a missing record mean a deleted one.
 */
const useReferenceBook = (): { refs: Record<ReferenceValueSource, ReferenceOption[]>; read: (source: ReferenceValueSource) => boolean } => {
  const { access } = useAccess();
  const may = (s: ReferenceValueSource) => {
    const resource = REFERENCE_RESOURCE[s];
    return !resource || canAccess({ access, resource, action: "VIEW" });
  };
  const departments = useReferenceOptions("departments", may("departments"));
  const teams = useReferenceOptions("teams", may("teams"));
  const offices = useReferenceOptions("offices", may("offices"));
  const legalEntities = useReferenceOptions("legalEntities", may("legalEntities"));
  const jobs = useReferenceOptions("jobs", may("jobs"));
  const levels = useReferenceOptions("levels", may("levels"));
  const calendars = useReferenceOptions("calendars", may("calendars"));
  const roles = useReferenceOptions("roles", may("roles"));
  const policies = useReferenceOptions("policies", may("policies"));
  const all = { departments, teams, offices, legalEntities, jobs, levels, calendars, roles, policies };
  return {
    refs: {
      departments: departments.known,
      teams: teams.known,
      offices: offices.known,
      legalEntities: legalEntities.known,
      jobs: jobs.known,
      levels: levels.known,
      calendars: calendars.known,
      roles: roles.known,
      policies: policies.known,
      people: [],
    },
    read: (source) => source !== "people" && Boolean(all[source].isRead),
  };
};

/** The forms an automation's Send a form steps send — the company's own or a step's copy. */
export const sentForms = (definition: Pick<AutomationDefinition, "steps"> | null | undefined): string[] => {
  const ids = new Set<string>();
  for (const { step } of flatten(definition)) if (step.type === "SEND_FORM" && step.formId) ids.add(step.formId);
  return [...ids].sort();
};

/** The people an automation's steps pick by name — who gets it, who does it, who approves. */
export const pickedPeople = (definition: Pick<AutomationDefinition, "steps"> | null | undefined): string[] => {
  const ids = new Set<string>();
  for (const { step } of flatten(definition)) {
    for (const r of [...(step.recipients ?? []), ...(step.assignee ? [step.assignee] : [])]) {
      if (r.kind === "USER" && r.userId) ids.add(r.userId);
    }
  }
  return [...ids].sort();
};

/**
 * Their names, read together and kept while the set of people is the same; a person the reader may not read stays
 * "a person". `loading` while the first read is on its way.
 */
const usePeopleNames = (ids: string[]): { names: Map<string, string>; loading: boolean } => {
  const { data, isLoading } = useSWR(
    ids.length ? ["automation-people", ...ids] : null,
    () => Promise.all(ids.map((id) => internalApiClient.get<User>(`/users/${id}`).catch(() => null))),
    { revalidateOnFocus: false },
  );
  const out = new Map<string, string>();
  (data ?? []).forEach((u, i) => {
    const name = u ? displayName(u) : "";
    if (name) out.set(ids[i], name);
  });
  return { names: out, loading: ids.length > 0 && isLoading };
};

const nameIn = (options: ReferenceOption[], id: string | null | undefined) => (id ? options.find((o) => o.id === id)?.label ?? null : null);

/**
 * The words of an automation. Names of the company's things come from the automation and reference catalogues; given
 * the definition, the people its steps pick are named too, else they read "a person".
 */
export const useAutomationWords = (definition?: Pick<AutomationDefinition, "steps"> | null) => {
  const t = useTranslations("automationsSettings");
  const tA = useTranslations("automations");
  const catalogQuery = useAutomationCatalog();
  const catalog = catalogQuery.data ?? EMPTY_CATALOG;
  const fields = useUserFields();
  const { refs, read } = useReferenceBook();
  const people = usePeopleNames(pickedPeople(definition));
  const formIds = sentForms(definition);
  const sent = useFormsById(formIds, formIds.length > 0);
  const short = useShortDates();
  const formatDate = useDateFormatter();
  const relative = useRelativeDateWords();
  const locale = useDisplayLocale();
  const language = useDisplayLanguage();
  const placeholder = usePlaceholderLabel();
  const fillable = useFillableLabel(catalog);
  const eventField = useEventFieldLabel();
  const dtos: FieldDTO[] = fields.data ?? [];
  const valueLabel = (dto: FieldDTO | undefined, v: string): string => {
    if (!dto) return v;
    if (isReferenceField(dto)) {
      const source = dto.valueSource as ReferenceValueSource;
      if (source === "people") return t("words.aPerson");
      return nameIn(refs[source] ?? [], v) ?? (read(source) ? t("conditions.deleted") : "…");
    }
    if (dto.type === "DATE") return relative(v) ?? formatDate(v, { style: "medium" });
    if (isManagedCatalogType(dto.type)) return getCatalogOptions(dto.type, language).find((o) => o.value === v)?.label ?? v;
    const option = dto.options?.find((o) => o.id === v);
    if (option) return option.label ?? option.value;
    if (v === "true") return t("conditions.yes");
    if (v === "false") return t("conditions.no");
    return v;
  };
  const listFormat = new Intl.ListFormat(locale, { type: "conjunction" });
  const orFormat = new Intl.ListFormat(locale, { type: "disjunction" });
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "long" });

  const names: NameBook = {
    role: (id) => catalog.roles.find((r) => r.id === id)?.name ?? nameIn(refs.roles, id),
    policy: (id) => nameIn(refs.policies, id),
    form: (id) => catalog.reviewForms.find((f) => f.value === id)?.label ?? null,
    sentForm: (id) => sent.find((q) => q.data?.id === id)?.data?.name ?? null,
    processTemplate: (id) => catalog.processTemplates.find((p) => p.value === id)?.label ?? null,
    dateAttribute: (id) => catalog.dateAttributes.find((a) => a.value === id)?.label ?? null,
    changeableField: (value) => (value ? changeableFieldLabel(tA, catalog, value) : null),
    isDateField: (value) => catalog.watchedFields.some((f) => f.key === value && f.kind === "DATE"),
    assignable: (type, id) => (type && ASSIGNABLE_SOURCE[type] ? nameIn(refs[ASSIGNABLE_SOURCE[type]], id) : null),
    // "…" while the names are on their way, so a card never says "a person" of somebody it is about to name.
    person: (id) => (id ? people.names.get(id) ?? (people.loading ? "…" : null) : null),
    fieldLabel: (field) => dtos.find((f) => f.id === field)?.label ?? unknownField(field, dtos, t),
    filterValue: (filter: FilterDTO) => {
      const dto = dtos.find((f) => f.id === filter.field);
      if (filter.values?.length) return orFormat.format(filter.values.map((v) => valueLabel(dto, v)));
      if (filter.op === "between") return t("conditions.range", { from: valueLabel(dto, filter.value ?? ""), to: valueLabel(dto, filter.valueTo ?? "") });
      return valueLabel(dto, filter.value ?? "");
    },
    fillable,
    placeholder,
    eventField,
    eventValue: (v) => eventValueLabel(t, v),
  };

  return automationWords({
    t,
    tA,
    names,
    date: (iso) => short.date(iso),
    list: (items) => listFormat.format(items),
    // ISO weekdays: 2024-01-01 was a Monday.
    weekday: (day) => weekdayFormat.format(new Date(2024, 0, day)),
    dayOfMonth: (month, day) => short.long(new Date(2024, month - 1, day), { hideYear: true }),
  });
};
