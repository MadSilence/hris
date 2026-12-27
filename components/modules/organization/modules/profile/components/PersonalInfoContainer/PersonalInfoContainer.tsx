"use client";

import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { AttributeType, choicesToIds } from "@/models/attribute";
import type { FieldDTO } from "@/models/user/fields";
import type { Attribute } from "@/models/attribute/Attribute";
import { parseObjectFields } from "@/models/attribute/objectFields";
import { User } from "@/models/user/User";
import { Icon } from "@/components/desact/icon";
import { FieldError } from "@/components/desact/field-error";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useActiveSectionScroll } from "@/components/modules/organization/modules/profile/hooks/useActiveSectionScroll";
import { useProfileEditGuard } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { useUserScheduledChanges } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";
import { useAssignmentProvenance } from "@/components/modules/automations/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { terminateUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import {
  EmploymentSection,
  changedEndFields,
  employmentStateOf,
  endValuesOf,
  rebaseEnd,
  toTerminatePayload,
  type EndValues,
} from "@/components/modules/organization/modules/profile/components/Employment";
import { givenName } from "@/models/user/personName";
import {
  overtimeChanged,
  overtimeDraftOf,
  overtimeProblem,
  overtimeTermsOf,
  type OvertimeDraft,
  type OvertimeProblem,
} from "@/models/salary";
import { useInvalidateSalary, usePersonOvertime } from "@/components/modules/salary/hooks";
import { useCanAccess } from "@/components/auth/useAccess";
import { useHolidayMutation, usePersonHolidayCalendar } from "@/components/modules/publicHolidays/data";
import { sameChoice } from "@/models/publicHolidays/calendarChoice";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";
import { cancelPlannedOvertimeAction, updatePersonOvertimeAction } from "@/components/modules/salary/actions/salaryActions";
import {
  AttributeFieldInput,
  AttributeFieldView,
  NamedGroup,
  attributeFieldError,
  clearedFieldError,
  isAttributeEmpty,
  valueToSave,
  writtenValueError,
} from "@/components/modules/attributeField/profile";
import { resolveMultiOptions } from "@/components/modules/attributeField/reading";
import { isEmptyValue } from "@/models/attribute/attributeValue";
import {
  PROFILE_HIDDEN_SYSTEM_FIELDS,
  isSystemFieldRequired,
  RecordTags,
  SystemFieldEditor,
  SystemFieldText,
  SystemFieldValue,
  canEditSystemField,
  clashingSystemFields,
  PROBATION_STATUS,
  changedSystemFields,
  isSystemFieldEmpty,
  rebaseSystemDraft,
  systemDraftOf,
  systemFieldProblem,
  systemPatchOf,
  undoSystemField,
  type SystemDraft,
} from "./components/SystemField";
import { RecordRow, SectionCard, SectionGroupLine } from "./components/SectionCard";
import { SectionContents } from "./components/SectionContents";
import { cn } from "@/lib/cn";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { EditPill } from "./components/EditPills";
import { ChangedFieldNote } from "./components/ChangedFieldNote";
import { ProbationStatusSelect } from "./components/ProbationStatus";
import { DerivedValue, derivedRowsOf, isDerivedEmpty, useDerivedLabel } from "./components/DerivedValue";
import { HolidayCalendarRow, holidayChoiceOf, usePersonTimeOffPolicies } from "./components/HolidayCalendarRow";
import { OvertimeRows } from "./components/OvertimeRows";
import {
  EmergencyContactsEditor,
  EmergencyContactsView,
  EntryListEditor,
  EntryListView,
} from "./components/RecordLists";
import { PersonalInfoSkeleton } from "./PersonalInfoSkeleton";
import {
  planRecordSections,
  requiredSystemFields,
  type DerivedRowKey,
  type RecordRowSpec,
  type RecordSectionSpec,
} from "./sectionPlan";

type PersonalInfoContainerProps = { user?: User };

/**
 * Has this value changed? Multi-value fields are **sets, not sequences**: the order the options were ticked in is
 * not part of the value, so reordering a multi-select must not arm Save.
 */
const sameValue = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) || Array.isArray(b)) {
    const norm = (v: unknown) =>
      (Array.isArray(v) ? v : [v]).map((x) => JSON.stringify(x)).sort();
    const aa = norm(a);
    const bb = norm(b);
    return aa.length === bb.length && aa.every((v, i) => v === bb[i]);
  }
  // An emptied field and one that was never filled are the same nothing.
  if (isEmptyValue(a) && isEmptyValue(b)) return true;
  return JSON.stringify(a) === JSON.stringify(b);
};

/**
 * The custom values by attribute id. An option arrives as `{ id, label }` and the form works in ids, so the pair is
 * unwrapped here, once, at the boundary: the select editor can match its items, the dirty check compares like with
 * like, and Save sends what the API takes.
 */
const customValuesOf = (custom: Record<string, unknown> | null | undefined, attributes: Attribute[]): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(custom ?? {})) {
    if (key.startsWith("attr:")) out[key.slice(5)] = value;
  }
  for (const attribute of attributes) {
    if (attribute.id in out) out[attribute.id] = choicesToIds(attribute.type, out[attribute.id]);
  }
  return out;
};

/** What a hidden bank value reads as: the same dots whatever its length, so the dots give nothing away. */
const HIDDEN_VALUE = "•••• ••••";

/** `--page-padding-y`, the page's top margin: where the contents list sticks and a picked section lands. */
const PAGE_TOP = 32;

/** The record and its save bar share these columns, so the bar stays under the card and not under the contents list. */
const RECORD_COLUMNS =
  "mx-auto flex w-full max-w-[1004px] justify-center gap-16 @max-[1300px]/page:max-w-[900px] @max-[1300px]/page:gap-10 @max-[1100px]/page:max-w-[860px]";
const RECORD_CARD_COLUMN = "min-w-0 max-w-[740px] flex-1 @max-[1300px]/page:max-w-[680px] @max-[1100px]/page:max-w-[640px]";
const RECORD_CONTENTS_COLUMN = "w-[200px] shrink-0 @max-[1300px]/page:w-[180px] @max-[864px]/page:hidden";

const attrRowId = (attributeId: string) => `attr:${attributeId}`;

/** The field a refusal of the profile's save names, as the row it is drawn under. */
const SERVER_FIELD_ROWS: Record<string, string> = {
  teamIds: "sys:team",
  departmentId: "sys:department",
  employmentType: "sys:employment_type",
};


type OvertimeField = Exclude<OvertimeProblem, null> | "from";
const OVERTIME_FIELDS: OvertimeField[] = ["payKind", "payValue", "timeOffRatio", "leaveTypeId", "from"];

/**
 * Profile › Personal info: everything the company keeps about a person, as section cards with a contents column. One
 * Edit opens every field the reader may write; one Save sends every change in one `PATCH`.
 */
export const PersonalInfoContainer: React.FC<PersonalInfoContainerProps> = ({ user }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const tHolidays = useTranslations("holidays.person");
  const groupsQuery = useAttributeGroups();
  const catalogueQuery = useUserFields();
  // The same query the header reads, so one request: a field that will change shows `→ new from <date>`.
  const { data: scheduledChanges } = useUserScheduledChanges(user?.id ?? "");
  // Whose decision each assigned value is: "From rule: …", or a hand value holding a rule off.
  const { data: provenance } = useAssignmentProvenance(user?.id ?? "");

  const [recordEl, setRecordEl] = useState<HTMLDivElement | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const isEditingRef = useRef(false);
  isEditingRef.current = isEditing;
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [initialValues, setInitialValues] = useState<Record<string, unknown>>({});
  const [draftValues, setDraftValues] = useState<Record<string, unknown>>({});
  /** The built-in fields' draft; null outside Edit. */
  const [systemDraft, setSystemDraft] = useState<SystemDraft | null>(null);
  /**
   * The person's version when Edit was pressed. It goes with the save, so a colleague's save in between is refused
   * (E00409) rather than overwritten.
   */
  const [openedAtVersion, setOpenedAtVersion] = useState<number | undefined>(undefined);
  /** The record the draft stands on: the one Edit opened, or the last one taken in. */
  const editedOverRef = useRef<User | null>(null);
  /** The fields somebody else saved another value of while the reader typed theirs. */
  const [clashes, setClashes] = useState<ReadonlySet<string>>(new Set());
  const [isBankShown, setIsBankShown] = useState(false);
  const [isAskingDiscard, setIsAskingDiscard] = useState(false);
  /** The ending as typed in the Employment card's end block; null outside Edit or with no ending ahead. */
  const [endDraft, setEndDraft] = useState<EndValues | null>(null);
  const [endServerError, setEndServerError] = useState<string | null>(null);
  /** The person's overtime terms as edited; null outside Edit or for a reader who may not change their pay. */
  const [overtimeDraft, setOvertimeDraft] = useState<OvertimeDraft | null>(null);
  const today = useCompanyToday();
  const [overtimeFrom, setOvertimeFrom] = useState(today);
  const [overtimeServerErrors, setOvertimeServerErrors] = useState<Partial<Record<OvertimeField, string>>>({});
  /** The holiday calendar as picked; null outside Edit or for a reader who may not change calendars. */
  const [holidayDraft, setHolidayDraft] = useState<CalendarChoice | null>(null);
  /** Refusals of the last save tied to one built-in field, by the field's id. */
  const [systemServerErrors, setSystemServerErrors] = useState<Record<string, string>>({});
  /** The field an "Add" asked for, focused once Edit has drawn it. */
  const [focusFieldId, setFocusFieldId] = useState<string | null>(null);

  const { setDirty: setGuardDirty } = useProfileEditGuard();
  const { userId: currentUserId } = useCurrentUser();
  const refreshPerson = useRefreshPerson();

  // Ending an employment is the right to manage the person, never one's own.
  const mayManageEmployment = Boolean(user) && currentUserId !== user?.id
    && (user?.capabilities?.["PEOPLE.PROFILE"] ?? []).includes("MANAGE");
  const isEnding = user ? employmentStateOf(user, undefined).ending : false;

  // Overtime is pay: whoever may see the person's salary reads it, the person their own; changing it is never one's own.
  const isSelf = Boolean(user) && currentUserId === user?.id;
  const payRights = user?.capabilities?.["PEOPLE.SALARY"] ?? [];
  const mayReadPay = isSelf || payRights.includes("VIEW");
  const mayEditPay = !isSelf && payRights.includes("EDIT");
  const overtimeQuery = usePersonOvertime(user?.id ?? "", Boolean(user) && mayReadPay);
  const overtime = overtimeQuery.data;
  const invalidateSalary = useInvalidateSalary(user?.id ?? "");

  // A reader the server refuses gets no row: whose holidays somebody has is not everyone's to see.
  const holidayCalendar = usePersonHolidayCalendar(user?.id ?? "", Boolean(user)).data;
  const mayEditHolidays = useCanAccess("ORG.PUBLIC_HOLIDAY_CALENDAR", "EDIT");
  const saveHolidayCalendar = useHolidayMutation("setPersonHolidayCalendarAction");
  const mayReadTimeOff = isSelf || (user?.capabilities?.["PEOPLE.TIME_OFF"] ?? []).includes("VIEW");
  const timeOffPolicies = usePersonTimeOffPolicies(mayReadTimeOff ? (user?.id ?? "") : "");
  // The card's own windows save beside an open Edit. Their new record becomes its baseline, version included —
  // otherwise Save would put the old job and dates back. A colleague's change is taken in when it refuses the save.
  const ownSaveRef = useRef(false);
  const lastUserRef = useRef(user);
  useEffect(() => {
    const before = lastUserRef.current;
    lastUserRef.current = user;
    if (!user || !before || before === user) return;
    const isOwnSave = ownSaveRef.current;
    ownSaveRef.current = false;
    if (!isEditingRef.current) return;
    // The ending is saved by its own call, which no version guards, so it follows the record whoever changed it.
    const endsNow = employmentStateOf(user, undefined).ending && mayManageEmployment;
    setEndDraft((draft) => (!endsNow ? null : draft ? rebaseEnd(endValuesOf(before), endValuesOf(user), draft) : endValuesOf(user)));
    if (!isOwnSave) return;
    const editedOver = editedOverRef.current ?? before;
    editedOverRef.current = user;
    setSystemDraft((draft) => (draft ? rebaseSystemDraft(editedOver, user, draft) : draft));
    setOpenedAtVersion(user.version);
  }, [user, mayManageEmployment]);
  const endRecord = useMemo(() => (user ? endValuesOf(user) : null), [user]);

  const groups = useMemo(
    () => [...(groupsQuery.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [groupsQuery.data],
  );

  const valueMap = useMemo(
    () => customValuesOf(user?.custom, groups.flatMap((g) => g.attributes)),
    [user?.custom, groups],
  );

  // New values from the server are the new baseline. An open edit keeps what was typed and follows the rest, or
  // Save would put the old values back.
  const baselineRef = useRef(valueMap);
  useEffect(() => {
    const before = baselineRef.current;
    baselineRef.current = valueMap;
    setInitialValues(valueMap);
    if (!isEditingRef.current) {
      setDraftValues(valueMap);
      return;
    }
    setDraftValues((draft) => {
      const next = { ...draft };
      for (const id of new Set([...Object.keys(before), ...Object.keys(valueMap)])) {
        if (sameValue(before[id], draft[id])) next[id] = valueMap[id];
      }
      return next;
    });
  }, [valueMap]);

  const fieldAccess = useMemo(() => user?.fieldAccess ?? {}, [user?.fieldAccess]);

  const visibleGroups = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, attributes: g.attributes.filter((a) => fieldAccess[`attr:${a.id}`]) })),
    [groups, fieldAccess],
  );
  const requiredFields = useMemo(() => requiredSystemFields(groups), [groups]);

  const editableAttrIds = useMemo(
    () => new Set(groups.flatMap((g) => g.attributes).filter((a) => fieldAccess[`attr:${a.id}`] === "EDIT").map((a) => a.id)),
    [groups, fieldAccess],
  );

  // Which system fields this caller may see *on this person* — resolved per target by the server and delivered in
  // `fieldAccess`, the same map custom attributes use.
  const systemFields = useMemo(
    () =>
      (catalogueQuery.data ?? []).filter(
        (f) => f.isSystem && !PROFILE_HIDDEN_SYSTEM_FIELDS.has(f.id) && Boolean(fieldAccess[f.id]),
      ),
    [catalogueQuery.data, fieldAccess],
  );

  const derivedRows = useMemo<DerivedRowKey[]>(
    () => (user ? [
      ...derivedRowsOf(user),
      ...(overtime ? ["overtime" as const] : []),
      ...(holidayCalendar ? ["holidayCalendar" as const] : []),
      ...(timeOffPolicies ? ["timeOffPolicies" as const] : []),
    ] : []),
    [user, overtime, holidayCalendar, timeOffPolicies],
  );
  const sections = useMemo(
    () => planRecordSections(systemFields, visibleGroups, derivedRows),
    [systemFields, visibleGroups, derivedRows],
  );
  const derivedLabel = useDerivedLabel();

  const sectionIds = sections.map((s) => s.id);
  // A picked section lands below the page's top margin, where the contents list sticks.
  const { activeId, registerSection, scrollToId } = useActiveSectionScroll({ sectionIds, offsetTop: PAGE_TOP });

  const attributesShown = useMemo(
    () => sections.flatMap((s) => s.groups.flat()).flatMap((row) => (row.kind === "attribute" ? [row.attribute] : [])),
    [sections],
  );

  /** Custom attributes whose draft differs from what was loaded — and that the caller may write. */
  const changedAttrIds = useMemo(
    () => new Set(isEditing
      ? attributesShown
        .filter((a) => editableAttrIds.has(a.id)
          && !sameValue(valueToSave(a, initialValues[a.id]), valueToSave(a, draftValues[a.id])))
        .map((a) => a.id)
      : []),
    [isEditing, attributesShown, editableAttrIds, initialValues, draftValues],
  );

  const changedSysFieldIds = useMemo(
    () => (user ? new Set(changedSystemFields(user, systemDraft)) : new Set<string>()),
    [user, systemDraft],
  );

  const changedEnd = endDraft && endRecord ? changedEndFields(endRecord, endDraft) : [];
  const isOvertimeChanged = overtimeChanged(overtimeDraft, overtime);
  const isHolidayChanged = Boolean(holidayDraft && holidayCalendar && !sameChoice(holidayDraft, holidayChoiceOf(holidayCalendar)));
  const changeCount = changedAttrIds.size + changedSysFieldIds.size + changedEnd.length
    + (isOvertimeChanged ? 1 : 0) + (isHolidayChanged ? 1 : 0);

  // `required` means "cannot be cleared", the rule the server applies — a field that arrived empty holds nothing up.
  const attributeErrors = useMemo(() => {
    const out = new Map<string, string>();
    if (!isEditing) return out;
    for (const attribute of attributesShown) {
      if (!editableAttrIds.has(attribute.id)) continue;
      const error = attributeFieldError(
        t,
        attribute,
        draftValues[attribute.id],
        !isAttributeEmpty(attribute, initialValues[attribute.id]),
      ) ?? (changedAttrIds.has(attribute.id) ? writtenValueError(t, attribute, draftValues[attribute.id], initialValues[attribute.id]) : null);
      if (error) out.set(attribute.id, error);
    }
    return out;
  }, [isEditing, attributesShown, editableAttrIds, changedAttrIds, draftValues, initialValues, t]);

  const systemErrors = useMemo(() => {
    const out = new Map<string, string>();
    if (!isEditing || !user) return out;
    for (const field of systemFields) {
      const problem = systemFieldProblem(user, systemDraft, field.id, requiredFields);
      if (problem) out.set(field.id, problem === "email" ? t("profile.validation.email") : clearedFieldError(t, field.label, field.id === "sys:email"));
      else if (systemServerErrors[field.id]) out.set(field.id, systemServerErrors[field.id]);
    }
    return out;
  }, [isEditing, user, systemFields, systemDraft, systemServerErrors, requiredFields, t]);

  const overtimeErrors = useMemo<Partial<Record<OvertimeField, string>>>(() => {
    if (!isEditing || !overtimeDraft || !isOvertimeChanged) return {};
    const problem = overtimeProblem(overtimeDraft);
    if (problem) return { [problem]: t(`profile.overtime.errors.${problem}`) };
    return overtimeServerErrors;
  }, [isEditing, overtimeDraft, isOvertimeChanged, overtimeServerErrors, t]);

  const endLastDayError = isEditing && endDraft
    ? (endDraft.lastDay ? endServerError : t("profile.employment.lastDayRequired"))
    : null;

  const hasErrors = attributeErrors.size + systemErrors.size + Object.keys(overtimeErrors).length > 0
    || (changedEnd.length > 0 && !endDraft?.lastDay);

  const canEditAny = Boolean(user) && (
    attributesShown.some((a) => editableAttrIds.has(a.id))
    || systemFields.some((f) => canEditSystemField(user!, f.id))
    || (mayManageEmployment && isEnding)
    || (mayEditPay && Boolean(overtime))
    || (mayEditHolidays && Boolean(holidayCalendar))
  );

  // Two ways to lose a draft: leaving the app (beforeunload) and switching profile tabs, which the
  // App Router cannot block — hence the shared guard the tab bar reads.
  const hasUnsavedDraft = changeCount > 0;

  const saveRef = useRef<() => Promise<boolean>>(async () => false);
  useEffect(() => {
    setGuardDirty(hasUnsavedDraft, () => saveRef.current(), changeCount);
    return () => setGuardDirty(false);
  }, [hasUnsavedDraft, changeCount, setGuardDirty]);

  useEffect(() => {
    if (!hasUnsavedDraft) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedDraft]);

  const startEditing = (focusOn?: string) => {
    if (!user) return;
    setSystemDraft(systemDraftOf(user));
    setDraftValues(initialValues);
    setOpenedAtVersion(user.version);
    editedOverRef.current = user;
    setClashes(new Set());
    setSaveError(null);
    setEndDraft(isEnding && mayManageEmployment ? endValuesOf(user) : null);
    setEndServerError(null);
    setOvertimeDraft(mayEditPay && overtime ? overtimeDraftOf(overtime.effective) : null);
    setOvertimeFrom(today);
    setOvertimeServerErrors({});
    setHolidayDraft(mayEditHolidays && holidayCalendar ? holidayChoiceOf(holidayCalendar) : null);
    setSystemServerErrors({});
    setIsEditing(true);
    setFocusFieldId(focusOn ?? null);
  };

  const leaveEditing = () => {
    setIsEditing(false);
    setSystemDraft(null);
    setOpenedAtVersion(undefined);
    editedOverRef.current = null;
    setClashes(new Set());
    setSaveError(null);
    setEndDraft(null);
    setEndServerError(null);
    setOvertimeDraft(null);
    setOvertimeServerErrors({});
    setHolidayDraft(null);
    setSystemServerErrors({});
  };

  useEffect(() => {
    if (!isEditing || !focusFieldId) return;
    const row = recordEl?.querySelector<HTMLElement>(`[data-record-field="${focusFieldId}"]`);
    row?.scrollIntoView?.({ block: "center" });
    row?.querySelector<HTMLElement>("input, textarea, button, [tabindex]:not([tabindex='-1'])")?.focus();
    setFocusFieldId(null);
  }, [isEditing, focusFieldId, recordEl]);

  const showFirstError = () => {
    const row = recordEl?.querySelector<HTMLElement>("[data-record-error='true']");
    row?.scrollIntoView?.({ behavior: "smooth", block: "center" });
    row?.querySelector<HTMLElement>("input, textarea, button, [tabindex]:not([tabindex='-1'])")?.focus({ preventScroll: true });
  };

  const onCancel = () => {
    if (changeCount > 0) setIsAskingDiscard(true);
    else leaveEditing();
  };

  /** Somebody else saved first: every field the reader left alone takes their value, and the next save stands on it. */
  const takeInTheirs = async (): Promise<boolean> => {
    const mine = editedOverRef.current;
    const theirs = user ? await refreshPerson(user.id) : undefined;
    if (!mine || !theirs || !systemDraft) return false;
    const attributes = groups.flatMap((g) => g.attributes);
    const [was, now] = [customValuesOf(mine.custom, attributes), customValuesOf(theirs.custom, attributes)];
    const clashing = new Set([
      ...clashingSystemFields(mine, theirs, systemDraft).filter((id) => canEditSystemField(theirs, id)),
      ...attributes
        .filter(({ id }) => changedAttrIds.has(id) && !sameValue(was[id], now[id]) && !sameValue(draftValues[id], now[id]))
        .map(({ id }) => attrRowId(id)),
    ]);
    editedOverRef.current = theirs;
    setSystemDraft(rebaseSystemDraft(mine, theirs, systemDraft));
    setOpenedAtVersion(theirs.version);
    setClashes(clashing);
    setSaveError(t("profile.record.savedMeanwhile", { clashes: clashing.size }));
    return true;
  };

  const onSave = async (): Promise<boolean> => {
    if (!user?.id) return false;
    // Save is never greyed out: a wrong field already says so under itself, and the page takes the reader to it.
    if (hasErrors) {
      showFirstError();
      return false;
    }

    const attributes: Record<string, unknown> = {};
    for (const attribute of groups.flatMap((g) => g.attributes)) {
      if (changedAttrIds.has(attribute.id)) attributes[attribute.id] = valueToSave(attribute, draftValues[attribute.id]);
    }
    const system = systemPatchOf(user, systemDraft);
    const patches = Object.keys(attributes).length > 0 || Object.keys(system).length > 0;

    if (!patches && changedEnd.length === 0 && !isOvertimeChanged && !isHolidayChanged) {
      leaveEditing();
      return true;
    }

    setIsSaving(true);
    let version = openedAtVersion;
    setSaveError(null);
    setEndServerError(null);
    setOvertimeServerErrors({});
    setSystemServerErrors({});
    try {
      // The ending is its own write: sent first, so a refused last day leaves the rest unsaved and still typed.
      if (endDraft && changedEnd.length > 0) {
        const ended = await terminateUserAction({ userId: user.id, ...toTerminatePayload(endDraft, null) });
        if (ended.status !== ActionStatus.SUCCESS) {
          if (ended.fieldErrors?.lastWorkingDay) setEndServerError(ended.fieldErrors.lastWorkingDay);
          else setSaveError(ended.errorMessage ?? fallbackErrorMessage());
          return false;
        }
        // The ending moved the person's version. Ours to follow, unless a colleague had already moved it before.
        const ours = user.version === openedAtVersion;
        if (ours) ownSaveRef.current = true;
        const saved = await refreshPerson(user.id);
        if (ours) version = saved?.version ?? version;
        if (!patches && !isOvertimeChanged && !isHolidayChanged) {
          leaveEditing();
          showSuccess(t("profile.record.saved"));
          return true;
        }
      }
      // Overtime is the salary module's write, sent before the profile's: a refused rate leaves the rest unsaved.
      if (overtimeDraft && isOvertimeChanged) {
        const saved = await updatePersonOvertimeAction({
          userId: user.id,
          terms: overtimeTermsOf(overtimeDraft),
          from: overtimeFrom,
        });
        if (saved.status !== ActionStatus.SUCCESS) {
          const onField = OVERTIME_FIELDS.filter((field) => saved.fieldErrors?.[field]);
          if (onField.length > 0) {
            setOvertimeServerErrors(Object.fromEntries(onField.map((field) => [field, saved.fieldErrors![field]])));
            window.setTimeout(showFirstError, 0);
          } else {
            setSaveError(saved.errorMessage ?? fallbackErrorMessage());
          }
          return false;
        }
        await invalidateSalary();
        if (!patches && !isHolidayChanged) {
          leaveEditing();
          showSuccess(t("profile.record.saved"));
          return true;
        }
      }
      // The holiday calendar is its own write too, before the profile's for the same reason.
      if (holidayDraft && isHolidayChanged) {
        try {
          await saveHolidayCalendar.mutateAsync([user.id, holidayDraft]);
        } catch (error) {
          setSaveError(error instanceof Error ? error.message : fallbackErrorMessage());
          return false;
        }
        if (!patches) {
          leaveEditing();
          showSuccess(t("profile.record.saved"));
          return true;
        }
      }
      // One request for the whole tab: the server checks each field it carries before writing any, and refuses the
      // whole save if one of them may not be written. A change of one's own email asks "confirm it is you" and then
      // confirms by a link to the new address; an admin's change of somebody else's applies at once — but over a
      // protected account, where the server asks too.
      const res = await withStepUpAction(() => updateUserAction({
        userId: user.id,
        version,
        ...system,
        ...(Object.keys(attributes).length > 0 ? { attributes } : {}),
      }));
      if (res.status === ActionStatus.SUCCESS) {
        setInitialValues(draftValues);
        // Read again before Edit closes: a person or a file just picked has no name in the draft.
        await refreshPerson(user.id);
        leaveEditing();
        showSuccess(t("profile.record.saved"));
        return true;
      }
      if (isSavedElsewhere(res) && await takeInTheirs()) return false;
      // The draft stays exactly as it was typed, so a refusal can be corrected rather than retyped.
      const onRows = Object.entries(res.fieldErrors ?? {}).filter(([field]) => SERVER_FIELD_ROWS[field]);
      if (onRows.length > 0) {
        setSystemServerErrors(Object.fromEntries(onRows.map(([field, message]) => [SERVER_FIELD_ROWS[field], message])));
        window.setTimeout(showFirstError, 0);
      } else {
        setSaveError(res.errorMessage ?? fallbackErrorMessage());
      }
      return false;
    } catch {
      // The call itself never came back: offline, or the app was updated under this page.
      setSaveError(fallbackErrorMessage());
      return false;
    } finally {
      setIsSaving(false);
    }
  };
  saveRef.current = onSave;

  // Both queries, not just the groups: the field catalogue produces half the sections, so painting before it lands
  // shows a record that looks like it has neither.
  if (groupsQuery.isLoading || catalogueQuery.isLoading) return <PersonalInfoSkeleton/>;

  if (groupsQuery.error || catalogueQuery.error) {
    return (
      <div className="grid flex-1 place-items-center">
        <ErrorState
          error={groupsQuery.error ?? catalogueQuery.error}
          title={t("profile.record.loadFailed")}
          message={t("profile.record.loadFailedText")}
          onRetry={() => {
            void groupsQuery.refetch();
            void catalogueQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (!user) return <PersonalInfoSkeleton/>;

  const addButton = (label: string, fieldId: string) => (
    <button
      type="button"
      onClick={() => startEditing(fieldId)}
      aria-label={t("profile.record.addField", { field: label })}
      className="font-medium text-accent-text hover:underline"
    >
      {tCommon("actions.add")}
    </button>
  );

  const fieldLabel = (field: FieldDTO) => {
    if (field.id === "sys:hire_date") return t("profile.record.fields.startDate");
    if (field.id === "sys:email") return t("profile.record.fields.workEmail");
    if (field.id === "sys:job") return t("profile.record.fields.job");
    if (field.id === "sys:level") return t("profile.record.fields.level");
    return field.label;
  };

  const renderSystemRow = (field: FieldDTO) => {
    const id = field.id;
    // The level is the job's grade: with no job there is no level to show or add.
    if (id === "sys:level" && !user.jobId) return null;
    const label = fieldLabel(field);
    const editable = canEditSystemField(user, id);

    if (isEditing && editable && systemDraft) {
      const error = systemErrors.get(id);
      return (
        <RecordRow key={id} label={label} state="edit" required={isSystemFieldRequired(id, requiredFields)} fieldId={id} invalid={Boolean(error)}>
          <SystemFieldEditor
            user={user}
            field={{ ...field, label }}
            draft={systemDraft}
            invalid={Boolean(error)}
            onDraftChange={(update) => {
              setSystemDraft((d) => (d ? update(d) : d));
              if (systemServerErrors[id]) setSystemServerErrors(({ [id]: _gone, ...rest }) => rest);
            }}
          />
          <FieldError>{error}</FieldError>
          {changedSysFieldIds.has(id) && (
            <ChangedFieldNote
              clash={clashes.has(id)}
              was={isSystemFieldEmpty(user, id) ? null : <SystemFieldText user={user} field={field} plain/>}
              onUndo={() => setSystemDraft((d) => (d ? undoSystemField(user, d, id) : d))}
            />
          )}
        </RecordRow>
      );
    }

    if (isSystemFieldEmpty(user, id)) {
      return editable && !isEditing
        ? <RecordRow key={id} label={label} fieldId={id}>{addButton(label, id)}</RecordRow>
        : <RecordRow key={id} label={label} state="absent" fieldId={id}/>;
    }

    return (
      <RecordRow key={id} label={label} fieldId={id}>
        <SystemFieldValue user={user} field={field} scheduledChanges={scheduledChanges} provenance={provenance}/>
      </RecordRow>
    );
  };

  /** A value as this tab reads it: seeded lists as entries, choices as outlined tags. */
  const attributeView = (attribute: Attribute, value: unknown): React.ReactNode => {
    if (attribute.systemKey === "EDUCATION") return <EntryListView kind="education" value={value}/>;
    if (attribute.systemKey === "CERTIFICATES") return <EntryListView kind="certificates" value={value}/>;
    if (attribute.type === AttributeType.MULTI_SELECT) {
      return <RecordTags values={resolveMultiOptions(attribute, value).map((o) => ({ id: o.key, name: o.label }))}/>;
    }
    return <AttributeFieldView attribute={attribute} rawValue={value}/>;
  };

  const attributeEditor = (attribute: Attribute) => {
    const onChange = (v: unknown) => setDraftValues((d) => ({ ...d, [attribute.id]: v }));
    if (attribute.systemKey === "EDUCATION" || attribute.systemKey === "CERTIFICATES") {
      return (
        <NamedGroup name={attribute.name}>
          <EntryListEditor
            kind={attribute.systemKey === "EDUCATION" ? "education" : "certificates"}
            value={draftValues[attribute.id]}
            onChange={onChange}
          />
        </NamedGroup>
      );
    }
    return (
      <AttributeFieldInput
        attribute={attribute}
        rawValue={draftValues[attribute.id]}
        onChange={onChange}
        invalid={Boolean(attributeErrors.get(attribute.id))}
        owner={{ id: user.id, name: givenName(user) || user.firstName || "" }}
      />
    );
  };

  const renderAttributeRow = (row: Extract<RecordRowSpec, { kind: "attribute" }>, hidden: boolean) => {
    const { attribute } = row;
    const id = attrRowId(attribute.id);
    const label = attribute.name;
    const editable = editableAttrIds.has(attribute.id);

    if (isEditing && editable) {
      const error = attributeErrors.get(attribute.id);
      const was = initialValues[attribute.id];
      // A list's old value is a whole list: its line says only Undo.
      const isList = attribute.type === AttributeType.OBJECT;
      return (
        <RecordRow key={id} label={label} state="edit" required={Boolean(attribute.required)} fieldId={id} invalid={Boolean(error)}>
          {attributeEditor(attribute)}
          {attribute.description && <p className="mt-1.5 text-hint text-tertiary">{attribute.description}</p>}
          <FieldError>{error}</FieldError>
          {changedAttrIds.has(attribute.id) && (
            <ChangedFieldNote
              clash={clashes.has(id)}
              was={isList || isAttributeEmpty(attribute, was) ? null : <AttributeFieldView attribute={attribute} rawValue={was}/>}
              onUndo={() => setDraftValues((d) => ({ ...d, [attribute.id]: initialValues[attribute.id] }))}
            />
          )}
        </RecordRow>
      );
    }

    if (hidden) {
      return (
        <RecordRow key={id} label={label} fieldId={id}>
          <span className="text-tertiary">{HIDDEN_VALUE}</span>
        </RecordRow>
      );
    }

    const value = initialValues[attribute.id];
    if (isAttributeEmpty(attribute, value)) {
      if (!editable || isEditing) return <RecordRow key={id} label={label} state="absent" fieldId={id}/>;
      return <RecordRow key={id} label={label} fieldId={id}>{addButton(label, id)}</RecordRow>;
    }

    return (
      <RecordRow key={id} label={label} fieldId={id}>
        {attributeView(attribute, value)}
      </RecordRow>
    );
  };

  /** The emergency contacts are the whole card: each contact an entry, no row label of their own. */
  const renderEmergencyContacts = (attribute: Attribute) => {
    const id = attrRowId(attribute.id);
    const editable = editableAttrIds.has(attribute.id);
    const value = initialValues[attribute.id];
    if (isEditing && editable) {
      return (
        <div key={id} data-record-field={id} data-record-error={attributeErrors.has(attribute.id) || undefined}>
          <EmergencyContactsEditor
            fields={parseObjectFields(attribute.objectFields)}
            value={draftValues[attribute.id]}
            onChange={(records) => setDraftValues((d) => ({ ...d, [attribute.id]: records }))}
          />
          <FieldError>{attributeErrors.get(attribute.id)}</FieldError>
          {changedAttrIds.has(attribute.id) && (
            <ChangedFieldNote clash={clashes.has(id)} onUndo={() => setDraftValues((d) => ({ ...d, [attribute.id]: initialValues[attribute.id] }))}/>
          )}
        </div>
      );
    }
    if (isAttributeEmpty(attribute, value)) {
      // A list that holds nothing yet says so to whoever may fill it; its Add is in Edit, beside the list.
      return editable && !isEditing
        ? <p key={id} data-record-field={id} className="py-2.5 text-record text-tertiary">{t("profile.record.noEmergencyContacts")}</p>
        : <RecordRow key={id} label={attribute.name} state="absent" fieldId={id}/>;
    }
    return (
      <div key={id} data-record-field={id}>
        <EmergencyContactsView fields={parseObjectFields(attribute.objectFields)} value={value} onAdd={editable && !isEditing ? () => startEditing(id) : undefined}/>
      </div>
    );
  };

  const cancelPlannedOvertime = async () => {
    const res = await cancelPlannedOvertimeAction({ userId: user.id });
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      return;
    }
    await invalidateSalary();
    showSuccess(t("profile.overtime.planCancelled"));
  };

  const renderDerivedRow = (key: DerivedRowKey) => {
    if (key === "overtime") {
      if (!overtime) return null;
      return (
        <OvertimeRows
          key={key}
          overtime={overtime}
          firstName={givenName(user) || user.firstName}
          draft={isEditing ? overtimeDraft : null}
          onDraftChange={(draft) => {
            setOvertimeDraft(draft);
            setOvertimeServerErrors({});
          }}
          errors={overtimeErrors}
          from={overtimeFrom}
          onFromChange={(from) => {
            setOvertimeFrom(from);
            setOvertimeServerErrors({});
          }}
          onCancelPlanned={mayEditPay ? () => void cancelPlannedOvertime() : undefined}
        />
      );
    }
    if (key === "holidayCalendar") {
      if (!holidayCalendar) return null;
      return (
        <HolidayCalendarRow
          key={key}
          current={holidayCalendar}
          draft={isEditing ? holidayDraft : null}
          disabled={isSaving}
          onDraftChange={setHolidayDraft}
        />
      );
    }
    if (key === "timeOffPolicies") {
      return timeOffPolicies?.length
        ? <RecordRow key={key} label={tHolidays("policies")}><RecordTags values={timeOffPolicies}/></RecordRow>
        : <RecordRow key={key} label={tHolidays("policies")} state="absent"/>;
    }
    const label = derivedLabel(key);
    if (key === "probationStatus" && isEditing && systemDraft && canEditSystemField(user, PROBATION_STATUS)) {
      const changed = changedSysFieldIds.has(PROBATION_STATUS);
      return (
        <RecordRow key={key} label={label} state="edit" fieldId={key}>
          <ProbationStatusSelect
            label={label}
            value={systemDraft.probationStatus}
            byHand={changed ? systemDraft.probationStatus !== "IN_PROGRESS" : Boolean(user.probationByHand)}
            onChange={(probationStatus) => setSystemDraft((d) => (d ? { ...d, probationStatus } : d))}
          />
          {changed && (
            <ChangedFieldNote
              clash={clashes.has(PROBATION_STATUS)}
              was={<DerivedValue user={user} rowKey={key}/>}
              onUndo={() => setSystemDraft((d) => (d ? undoSystemField(user, d, PROBATION_STATUS) : d))}
            />
          )}
        </RecordRow>
      );
    }
    if (isDerivedEmpty(user, key)) return <RecordRow key={key} label={label} state="absent"/>;
    return (
      <RecordRow key={key} label={label}>
        <DerivedValue user={user} rowKey={key}/>
      </RecordRow>
    );
  };

  const renderSection = (section: RecordSectionSpec) => {
    const name = section.name;
    // A colleague's bank details open hidden, for whoever may read them; one's own are shown in full, and in Edit
    // whoever may change them sees them.
    const readableBank = section.key === "bank" && !isSelf
      && section.groups.flat().some((row) => row.kind === "attribute");
    const hidden = readableBank && !isEditing && !isBankShown;
    const eye = readableBank && !isEditing ? (
      <button
        type="button"
        onClick={() => setIsBankShown((shown) => !shown)}
        aria-pressed={isBankShown}
        aria-label={isBankShown ? t("profile.record.hideBank") : t("profile.record.showBank")}
        className="grid size-9 shrink-0 place-items-center rounded-record-tile bg-card text-secondary shadow-card hover:text-primary"
      >
        <Icon icon={isBankShown ? ViewOffSlashIcon : ViewIcon} className="size-[18px]"/>
      </button>
    ) : null;

    const rows = section.groups.map((group, index) => (
      <React.Fragment key={index}>
        {index > 0 && <SectionGroupLine/>}
        {group.map((row) => {
          if (row.kind === "system") return renderSystemRow(row.field);
          if (row.kind === "derived") return renderDerivedRow(row.key);
          return section.key === "emergency" && row.attribute.systemKey === "EMERGENCY_CONTACTS"
            ? renderEmergencyContacts(row.attribute)
            : renderAttributeRow(row, hidden);
        })}
      </React.Fragment>
    ));

    if (section.key === "employment" && endRecord) {
      return (
        <EmploymentSection
          key={section.id}
          ref={(el) => registerSection(section.id, el)}
          sectionId={section.id}
          title={name}
          icon={section.icon}
          user={user}
          firstName={givenName(user) || user.firstName}
          isEditing={isEditing}
          rows={rows}
          endDraft={endDraft}
          endRecord={endRecord}
          onEndDraftChange={setEndDraft}
          endLastDayError={endLastDayError}
          onStartEditing={() => startEditing()}
          onWindowSaved={() => {
            ownSaveRef.current = true;
          }}
        />
      );
    }

    return (
      <SectionCard
        key={section.id}
        ref={(el) => registerSection(section.id, el)}
        sectionId={section.id}
        title={name}
        icon={section.icon}
        action={eye}
      >
        {rows}
      </SectionCard>
    );
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <div ref={setRecordEl} className="relative flex-1" inert={isSaving}>
        <div className={cn(RECORD_COLUMNS, "items-start pb-28")}>
          <div className={cn(RECORD_CARD_COLUMN, "flex flex-col gap-6")}>
            {sections.length > 0
              ? sections.map(renderSection)
              : <p className="py-6 text-body text-tertiary">{t("profile.fields.noneVisible")}</p>}
          </div>
          {sections.length > 0 && (
            <aside className={cn("sticky top-(--page-padding-y)", RECORD_CONTENTS_COLUMN)}>
              <SectionContents
                sections={sections.map((s) => ({ id: s.id, name: s.name }))}
                activeId={activeId || sections[0]?.id}
                onSelect={(id) => scrollToId(id)}
              />
            </aside>
          )}
        </div>
      </div>

      {canEditAny && (isEditing
        ? (
          <FloatingSaveBar
            label={t("profile.record.editing")}
            changeCount={changeCount}
            isSaving={isSaving}
            error={saveError}
            onCancel={onCancel}
            onSave={() => void onSave()}
            frame={(bar) => (
              <div className={RECORD_COLUMNS}>
                <div className={cn(RECORD_CARD_COLUMN, "flex justify-center")}>{bar}</div>
                {sections.length > 0 && <div className={RECORD_CONTENTS_COLUMN} />}
              </div>
            )}
          />
        )
        : <EditPill onClick={() => startEditing()}/>)}

      <ConfirmCancelModal
        isOpen={isAskingDiscard}
        onSaveAction={onSave}
        changes={changeCount}
        onCancelAction={() => setIsAskingDiscard(false)}
        onConfirmAction={() => {
          setIsAskingDiscard(false);
          leaveEditing();
        }}
      />
    </div>
  );
};
