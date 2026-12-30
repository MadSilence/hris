"use client";

import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { User } from "@/models/user/User";
import { Icon } from "@/components/desact/icon";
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
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { EmploymentSection } from "@/components/modules/organization/modules/profile/components/Employment";
import { givenName, displayName } from "@/models/user/personName";
import { choicesToIds } from "@/models/attribute";
import type { ProfileChange } from "@/models/profileChanges";
import {
  RequestDetailsWindow, useAnswerProfileChanges, useDetailsChoices, useFieldNames, useInvalidateProfileChanges, useProfileChanges,
} from "@/components/modules/profileChanges";
import { AskedBox, FillInWindow, useOwedDetails } from "@/components/modules/organization/modules/profile/components/DetailsRequest";
import {
  PROFILE_HIDDEN_SYSTEM_FIELDS, RecordTags, canEditSystemField, isSystemFieldEmpty, PROBATION_STATUS, SystemFieldText, withWaiting,
} from "./components/SystemField";
import { ApprovalNote, DecideRow } from "./components/ProfileChange";
import { RecordRow, SectionCard, SectionGroupLine } from "./components/SectionCard";
import { SectionContents } from "./components/SectionContents";
import { cn } from "@/lib/cn";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { EditPill } from "./components/EditPills";
import { ChangedFieldNote } from "./components/ChangedFieldNote";
import { ProbationStatusSelect } from "./components/ProbationStatus";
import { DerivedValue, derivedRowsOf, isDerivedEmpty, useDerivedLabel } from "./components/DerivedValue";
import { HolidayCalendarRow, usePersonTimeOffPolicies } from "./components/HolidayCalendarRow";
import { OvertimeRows } from "./components/OvertimeRows";
import { AttributeRow, AttributeValue, EmergencyContactsRow } from "./components/AttributeRow";
import { isAttributeEmpty } from "@/components/modules/attributeField/profile";
import { SystemRow } from "./components/SystemRow";
import {
  attrRowId,
  refusedAttributes,
  type SaveOutcome,
  useCustomFieldsDraft,
  useEndingDraft,
  useHolidayCalendarDraft,
  useOvertimeDraft,
  useSystemFieldsDraft,
} from "./drafts";
import { PersonalInfoSkeleton } from "./PersonalInfoSkeleton";
import { planRecordSections, requiredSystemFields, type DerivedRowKey, type RecordSectionSpec } from "./sectionPlan";

type PersonalInfoContainerProps = {
  user?: User;
  /** Opened from an email or Home to fill in what was asked for. */
  fillIn?: boolean;
  onFillInClosed?: () => void;
};

const NO_CHANGES: ProfileChange[] = [];

/** `--page-padding-y`, the page's top margin: where the contents list sticks and a picked section lands. */
const PAGE_TOP = 32;

/** The record and its save bar share these columns, so the bar stays under the card and not under the contents list. */
const RECORD_COLUMNS =
  "mx-auto flex w-full max-w-[1004px] justify-center gap-16 @max-[1300px]/page:max-w-[900px] @max-[1300px]/page:gap-10 @max-[1100px]/page:max-w-[860px]";
const RECORD_CARD_COLUMN = "min-w-0 max-w-[740px] flex-1 @max-[1300px]/page:max-w-[680px] @max-[1100px]/page:max-w-[640px]";
const RECORD_CONTENTS_COLUMN = "w-[200px] shrink-0 @max-[1300px]/page:w-[180px] @max-[864px]/page:hidden";

/** The field a refusal of the profile's save names, as the row it is drawn under. */
const SERVER_FIELD_ROWS: Record<string, string> = {
  teamIds: "sys:team",
  departmentId: "sys:department",
  employmentType: "sys:employment_type",
};

/**
 * Profile › Personal info: everything the company keeps about a person, as section cards with a contents column. One
 * Edit opens every field the reader may write; one Save sends every change in one `PATCH`.
 */
export const PersonalInfoContainer: React.FC<PersonalInfoContainerProps> = ({ user, fillIn = false, onFillInClosed }) => {
  const t = useTranslations("organization");
  const tHolidays = useTranslations("holidays.person");
  const groupsQuery = useAttributeGroups();
  const catalogueQuery = useUserFields();
  // The same query the header reads, so one request: a field that will change shows `→ new from <date>`.
  const { data: scheduledChanges } = useUserScheduledChanges(user?.id ?? "");
  // Whose decision each assigned value is: "From rule: …", or a hand value holding a rule off.
  const { data: provenance } = useAssignmentProvenance(user?.id ?? "");

  const [recordEl, setRecordEl] = useState<HTMLDivElement | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const isEditingRef = useRef(isEditing);
  isEditingRef.current = isEditing;
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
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
  /** The field an "Add" asked for, focused once Edit has drawn it. */
  const [focusFieldId, setFocusFieldId] = useState<string | null>(null);

  const { setDirty: setGuardDirty } = useProfileEditGuard();
  const { userId: currentUserId } = useCurrentUser();
  const refreshPerson = useRefreshPerson();

  const isSelf = Boolean(user) && currentUserId === user?.id;
  const { data: profileChanges = NO_CHANGES } = useProfileChanges(user?.id ?? "");
  const changeOf = useMemo(() => new Map(profileChanges.map((change) => [change.field, change])), [profileChanges]);
  const ownWaiting = useMemo(
    () => (isSelf ? profileChanges.filter((change) => change.status === "WAITING") : NO_CHANGES),
    [isSelf, profileChanges],
  );
  const { takeBack } = useAnswerProfileChanges();
  const invalidateChanges = useInvalidateProfileChanges();
  const { savedWaiting } = useFieldNames();
  const tChanges = useTranslations("profileChanges");
  const shortDates = useShortDates();
  const owed = useOwedDetails(isSelf);
  const [isFillingIn, setIsFillingIn] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  // Ending an employment is the right to manage the person, never one's own.
  const mayManageEmployment = Boolean(user) && !isSelf && (user?.capabilities?.["PEOPLE.PROFILE"] ?? []).includes("MANAGE");
  const ending = useEndingDraft({ user, mayEdit: mayManageEmployment, isEditing });
  const overtime = useOvertimeDraft({ user, isSelf, isEditing });
  const holidays = useHolidayCalendarDraft(user);
  const mayReadTimeOff = isSelf || (user?.capabilities?.["PEOPLE.TIME_OFF"] ?? []).includes("VIEW");
  const timeOffPolicies = usePersonTimeOffPolicies(mayReadTimeOff ? (user?.id ?? "") : "");

  const groups = useMemo(
    () => [...(groupsQuery.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [groupsQuery.data],
  );
  const attributes = useMemo(() => groups.flatMap((g) => g.attributes), [groups]);
  const fieldAccess = useMemo(() => user?.fieldAccess ?? {}, [user?.fieldAccess]);

  const visibleGroups = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, attributes: g.attributes.filter((a) => fieldAccess[`attr:${a.id}`]) })),
    [groups, fieldAccess],
  );
  const requiredFields = useMemo(() => requiredSystemFields(groups), [groups]);

  // Which system fields this caller may see *on this person* — resolved per target by the server and delivered in
  // `fieldAccess`, the same map custom attributes use.
  const systemFields = useMemo(
    () =>
      (catalogueQuery.data ?? []).filter(
        (f) => f.isSystem && !PROFILE_HIDDEN_SYSTEM_FIELDS.has(f.id) && Boolean(fieldAccess[f.id]),
      ),
    [catalogueQuery.data, fieldAccess],
  );

  const hasOvertime = Boolean(overtime.terms);
  const hasHolidayCalendar = Boolean(holidays.current);
  const derivedRows = useMemo<DerivedRowKey[]>(
    () => (user ? [
      ...derivedRowsOf(user),
      ...(hasOvertime ? ["overtime" as const] : []),
      ...(hasHolidayCalendar ? ["holidayCalendar" as const] : []),
      ...(timeOffPolicies ? ["timeOffPolicies" as const] : []),
    ] : []),
    [user, hasOvertime, hasHolidayCalendar, timeOffPolicies],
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

  const waitingValues = useMemo(() => {
    const waits = new Map(ownWaiting.map((change) => [change.field, change.value]));
    return new Map(attributes.flatMap((a) => (waits.has(attrRowId(a.id)) ? [[a.id, choicesToIds(a.type, waits.get(attrRowId(a.id)))] as const] : [])));
  }, [ownWaiting, attributes]);
  const custom = useCustomFieldsDraft({ user, attributes, shown: attributesShown, waiting: waitingValues, isEditing });
  const system = useSystemFieldsDraft({ user, fields: systemFields, requiredFields, waiting: ownWaiting, isEditing });

  // The card's own windows save beside an open Edit. Their new record becomes its baseline, version included —
  // otherwise Save would put the old job and dates back. A colleague's change is taken in when it refuses the save.
  const ownSaveRef = useRef(false);
  const lastUserRef = useRef(user);
  const { follow: followEnding } = ending;
  const { rebase: rebaseSystem } = system;
  useEffect(() => {
    const before = lastUserRef.current;
    lastUserRef.current = user;
    if (!user || !before || before === user) return;
    const isOwnSave = ownSaveRef.current;
    ownSaveRef.current = false;
    if (!isEditingRef.current) return;
    followEnding(before, user);
    if (!isOwnSave) return;
    const editedOver = editedOverRef.current ?? before;
    editedOverRef.current = user;
    rebaseSystem(editedOver, user);
    setOpenedAtVersion(user.version);
  }, [user, followEnding, rebaseSystem]);

  const changeCount = custom.changedIds.size + system.changedIds.size + ending.changeCount
    + (overtime.isChanged ? 1 : 0) + (holidays.isChanged ? 1 : 0);
  const hasErrors = custom.errors.size + system.errors.size + Object.keys(overtime.errors).length > 0 || ending.hasError;

  const canEditAny = Boolean(user) && (
    attributesShown.some((a) => custom.editableIds.has(a.id))
    || systemFields.some((f) => canEditSystemField(user!, f.id))
    || ending.isEditable
    || (overtime.mayEdit && hasOvertime)
    || (holidays.mayEdit && hasHolidayCalendar)
  );

  // The server says what is empty and may be asked for: the reader's own rights over the page do not say it.
  const { data: toAsk } = useDetailsChoices(user ? [user.id] : [], canEditAny && !isSelf);
  const mayRequest = !isSelf && (toAsk?.choices.length ?? 0) > 0;
  const showsFillIn = (isFillingIn || fillIn) && !isEditing;
  const closeFillIn = () => {
    setIsFillingIn(false);
    onFillInClosed?.();
  };

  const hasUnsavedDraft = changeCount > 0;

  const saveRef = useRef<() => Promise<boolean>>(async () => false);
  useEffect(() => {
    setGuardDirty(hasUnsavedDraft, () => saveRef.current(), changeCount);
    return () => setGuardDirty(false);
  }, [hasUnsavedDraft, changeCount, setGuardDirty]);

  const startEditing = (focusOn?: string) => {
    if (!user) return;
    system.open(user);
    custom.open();
    ending.open(user);
    overtime.open();
    holidays.open();
    setOpenedAtVersion(user.version);
    editedOverRef.current = user;
    setClashes(new Set());
    setSaveError(null);
    setIsEditing(true);
    setFocusFieldId(focusOn ?? null);
  };

  const leaveEditing = () => {
    setIsEditing(false);
    system.close();
    ending.close();
    overtime.close();
    holidays.close();
    setOpenedAtVersion(undefined);
    editedOverRef.current = null;
    setClashes(new Set());
    setSaveError(null);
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
    if (!mine || !theirs || !system.draft) return false;
    const clashing = new Set([...system.clashingRows(mine, theirs), ...custom.clashingRows(mine, theirs)]);
    editedOverRef.current = theirs;
    system.rebase(mine, theirs);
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

    const attributeChanges = custom.changes();
    const systemChanges = system.changes();
    const sectionOf = new Map(sections.flatMap((s) => s.groups.flat().map((row) => [
      row.kind === "attribute" ? attrRowId(row.attribute.id) : row.kind === "system" ? row.field.id : row.key, s,
    ] as const)));
    const named = (id: string, label: string, systemKey?: string | null) => {
      const section = sectionOf.get(id);
      return { label, systemKey, section: section?.name, sectionKey: section?.key === "bank" ? "BANK_DETAILS" : null };
    };
    const waits = [
      ...system.asked().map((f) => named(f.id, f.label)),
      ...custom.asked().map((a) => named(attrRowId(a.id), a.name, a.systemKey)),
    ];
    let version = openedAtVersion;

    const saveEnding = async (): Promise<SaveOutcome> => {
      const outcome = await ending.save();
      if (outcome !== "saved") return outcome;
      // The ending moved the person's version. Ours to follow, unless a colleague had already moved it before.
      const ours = user.version === openedAtVersion;
      if (ours) ownSaveRef.current = true;
      const saved = await refreshPerson(user.id);
      if (ours) version = saved?.version ?? version;
      return "saved";
    };

    // One request: the server checks each field it carries before writing any, and refuses the whole save if one of
    // them may not be written. A change of one's own email asks "confirm it is you" and then confirms by a link to the
    // new address; an admin's change of somebody else's applies at once — but over a protected account, where the
    // server asks too.
    const saveProfile = async (): Promise<SaveOutcome | "takenIn"> => {
      const res = await withStepUpAction(() => updateUserAction({
        userId: user.id,
        version,
        ...systemChanges,
        ...(Object.keys(attributeChanges).length > 0 ? { attributes: attributeChanges } : {}),
      }));
      if (res.status === ActionStatus.SUCCESS) {
        custom.settle();
        // Read again before Edit closes: a person or a file just picked has no name in the draft.
        await Promise.all([refreshPerson(user.id), invalidateChanges()]);
        return "saved";
      }
      if (isSavedElsewhere(res) && await takeInTheirs()) return "takenIn";
      const onRows = Object.entries(res.fieldErrors ?? {}).filter(([field]) => SERVER_FIELD_ROWS[field]);
      const onAttributes = refusedAttributes(res.fieldErrors, attributesShown);
      if (onRows.length === 0 && Object.keys(onAttributes).length === 0) return { refused: res.errorMessage };
      custom.refuse(onAttributes);
      system.refuse(Object.fromEntries(onRows.map(([field, message]) => [SERVER_FIELD_ROWS[field], message])));
      return "onField";
    };

    // Each write answers whether it went through; a refused one leaves those after it unsaved and still typed. The
    // profile goes last: its version has to follow the one the ending moves.
    const steps: (() => Promise<SaveOutcome | "takenIn">)[] = [];
    if (ending.changeCount > 0) steps.push(saveEnding);
    if (overtime.isChanged) steps.push(overtime.save);
    if (holidays.isChanged) steps.push(holidays.save);
    if (Object.keys(attributeChanges).length > 0 || Object.keys(systemChanges).length > 0) steps.push(saveProfile);
    if (steps.length === 0) {
      leaveEditing();
      return true;
    }

    setIsSaving(true);
    setSaveError(null);
    ending.clearRefusals();
    overtime.clearRefusals();
    system.clearRefusals();
    try {
      for (const step of steps) {
        const outcome = await step();
        if (outcome === "saved") continue;
        // The row's error is drawn first, then the page goes to it.
        if (outcome === "onField") window.setTimeout(showFirstError, 0);
        else if (outcome !== "takenIn") setSaveError(outcome.refused ?? fallbackErrorMessage());
        return false;
      }
      leaveEditing();
      showSuccess(waits.length > 0 ? savedWaiting(waits) : t("profile.record.saved"));
      return true;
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

  const firstName = givenName(user) || user.firstName || "";
  const rowProps = {
    user, isEditing, clashes, onEditAction: startEditing, onTakeBack: (change: ProfileChange) => void takeBack(user.id, change.id),
  };
  const asksFor = (id: string) => fieldAccess[id] === "ASK";

  const renderDerivedRow = (key: DerivedRowKey) => {
    if (key === "overtime") {
      if (!overtime.terms) return null;
      return (
        <OvertimeRows
          key={key}
          overtime={overtime.terms}
          firstName={givenName(user) || user.firstName}
          draft={isEditing ? overtime.draft : null}
          onDraftChange={overtime.set}
          errors={overtime.errors}
          from={overtime.from}
          onFromChange={overtime.setFrom}
          onCancelPlanned={overtime.mayEdit ? () => void overtime.cancelPlanned() : undefined}
        />
      );
    }
    if (key === "holidayCalendar") {
      if (!holidays.current) return null;
      return (
        <HolidayCalendarRow
          key={key}
          current={holidays.current}
          draft={isEditing ? holidays.draft : null}
          disabled={isSaving}
          onDraftChange={holidays.set}
        />
      );
    }
    if (key === "timeOffPolicies") {
      return timeOffPolicies?.length
        ? <RecordRow key={key} label={tHolidays("policies")}><RecordTags values={timeOffPolicies}/></RecordRow>
        : <RecordRow key={key} label={tHolidays("policies")} state="absent"/>;
    }
    const label = derivedLabel(key);
    if (key === "probationStatus" && isEditing && system.draft && canEditSystemField(user, PROBATION_STATUS)) {
      const changed = system.changedIds.has(PROBATION_STATUS);
      return (
        <RecordRow key={key} label={label} state="edit" fieldId={key}>
          <ProbationStatusSelect
            label={label}
            value={system.draft.probationStatus}
            byHand={changed ? system.draft.probationStatus !== "IN_PROGRESS" : Boolean(user.probationByHand)}
            onChange={(probationStatus) => system.update((d) => ({ ...d, probationStatus }))}
          />
          {changed && (
            <ChangedFieldNote
              clash={clashes.has(PROBATION_STATUS)}
              was={<DerivedValue user={user} rowKey={key}/>}
              onUndo={() => system.undo(PROBATION_STATUS)}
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

    const writable = isEditing
      ? section.groups.flat().flatMap((row) => (row.kind === "attribute" && custom.editableIds.has(row.attribute.id)
        ? [attrRowId(row.attribute.id)]
        : row.kind === "system" && canEditSystemField(user, row.field.id) ? [row.field.id] : []))
      : [];
    const allWait = writable.length > 1 && writable.every(asksFor);

    const rows = section.groups.map((group, index) => (
      <React.Fragment key={index}>
        {index === 0 && allWait && <ApprovalNote section/>}
        {index > 0 && <SectionGroupLine/>}
        {group.map((row) => {
          if (row.kind === "derived") return renderDerivedRow(row.key);
          const fieldId = row.kind === "system" ? row.field.id : attrRowId(row.attribute.id);
          const change = changeOf.get(fieldId);
          const changeProps = { change, approvalNote: asksFor(fieldId) && !allWait };
          if (change?.mayDecide && !isEditing) {
            const deciding = { userId: user.id, firstName, label: change.label, change };
            if (row.kind === "system") {
              const old = isSystemFieldEmpty(user, fieldId) ? null : <SystemFieldText user={user} field={row.field} plain/>;
              return (
                <DecideRow
                  key={fieldId}
                  {...deciding}
                  value={change.empties ? old : <SystemFieldText user={withWaiting(user, [change])} field={row.field} plain/>}
                  old={old}
                />
              );
            }
            const held = custom.valueOf(row.attribute.id);
            const old = isAttributeEmpty(row.attribute, held) ? null : <AttributeValue attribute={row.attribute} value={held}/>;
            return (
              <DecideRow
                key={fieldId}
                {...deciding}
                value={change.empties
                  ? old
                  : <AttributeValue attribute={row.attribute} value={choicesToIds(row.attribute.type, change.value)}/>}
                old={old}
              />
            );
          }
          if (row.kind === "system") {
            return (
              <SystemRow
                key={row.field.id}
                field={row.field}
                system={system}
                requiredFields={requiredFields}
                scheduledChanges={scheduledChanges}
                provenance={provenance}
                {...rowProps}
                {...changeProps}
              />
            );
          }
          return section.key === "emergency" && row.attribute.systemKey === "EMERGENCY_CONTACTS"
            ? <EmergencyContactsRow key={row.attribute.id} attribute={row.attribute} custom={custom} {...rowProps} {...changeProps}/>
            : <AttributeRow key={row.attribute.id} attribute={row.attribute} custom={custom} hidden={hidden} {...rowProps} {...changeProps}/>;
        })}
      </React.Fragment>
    ));

    if (section.key === "employment" && ending.record) {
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
          endDraft={ending.draft}
          endRecord={ending.record}
          onEndDraftChange={ending.set}
          endLastDayError={ending.lastDayError}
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
      {owed && !isEditing && <AskedBox fields={owed.fields} dueDate={owed.dueDate} onFillIn={() => setIsFillingIn(true)}/>}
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
        : <EditPill onClick={() => startEditing()} onRequest={mayRequest ? () => setIsRequesting(true) : undefined}/>)}

      {isRequesting && (
        <RequestDetailsWindow
          userIds={[user.id]}
          person={{ name: displayName(user), firstName }}
          onCloseAction={() => setIsRequesting(false)}
        />
      )}
      {showsFillIn && owed && (
        <FillInWindow
          user={user}
          asked={owed.fields}
          title={tChanges("fillIn.title")}
          lead={owed.dueDate && tChanges("fillIn.due", { date: shortDates.date(owed.dueDate, { hideYear: true }) })}
          attributes={attributes}
          systemFields={systemFields}
          onCloseAction={closeFillIn}
        />
      )}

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
