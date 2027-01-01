"use client";

import { answered } from "@/lib/errors/answered";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { firstWordOf } from "@/models/user/personName";
import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowDown01Icon, ArrowUp01Icon, Login03Icon, Logout03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { ActionStatus } from "@/components/models/ActionStatus";
import { cn } from "@/lib/cn";
import { isoToday, useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import { useUser } from "@/components/hooks/useUser/useUser";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { PersonMenu } from "@/components/modules/tasks/components/PersonMenu";
import { useTaskDates } from "@/components/modules/tasks/lib/taskDates";
import { previewStartAction, startProcessAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle, useLifecycleTemplates } from "@/components/modules/lifecycle/hooks";
import { assigneeKindText } from "@/components/modules/lifecycle/i18n";
import { phaseOfOffset, phasesOf, type Phase } from "@/components/modules/lifecycle/shared/phaseGrid";
import { answersFor, MessageFields, type MessageAnswers } from "./MessageFields";
import type { ItemOverride, MentorTasks, PlannedTask, ProcessType, StartPreview, StartProcessRequest } from "@/models/lifecycle";
import { emptySegment, type Segment, type UserRefDTO } from "@/models/segment/Segment";
import { EndEmploymentWindow } from "@/components/modules/organization/modules/profile/components/Employment/EndEmploymentWindow";
import { displayName, givenName } from "@/models/user/personName";
import { pronounSelect } from "@/models/user/pronouns";

type Props = {
  open: boolean;
  /** The process it opens on; the window lets either be picked. */
  type?: ProcessType;
  /** The person, fixed — the profile's ⋯. Absent on the Lifecycle page, where the window searches for them. */
  userId?: string | null;
  onCloseAction: () => void;
};

type Edit = { assignee?: PickedUser | null; removed?: boolean };

/** Refusals that end the window: nothing to start for this person and this process. */
const REFUSAL_CODES = new Set<string>([errorCodes.lifecycle.ONBOARDING_ALREADY_EXISTS]);

// Drafts too: an onboarding is usually started before the person's first day.
// A joiner is PROSPECTIVE, which only the inactive statuses reach; somebody who left starts neither process.
const PEOPLE: Segment = { ...emptySegment(), drafts: "INCLUDE", includeInactive: true };
const canStart = (u: UserRefDTO) => u.status !== "TERMINATED";
const PEOPLE_EXTRAS = ["job", "team", "hireDate"];

const picked = (ref: { id: string; name: string; avatarUrl?: string | null }): PickedUser => {
  const first = firstWordOf(ref.name);
  return { id: ref.id, firstName: first, lastName: ref.name.slice(first.length).trim(), avatarUrl: ref.avatarUrl ?? null };
};
const fullName = (person: PickedUser) => displayName(person) || person.email || "";
const jobOf = (u: UserRefDTO): string | undefined => (u.extras?.job as { name?: string } | undefined)?.name;
const placeOf = (u: UserRefDTO): string | null => {
  const teams = u.extras?.team as { name?: string }[] | { name?: string } | undefined;
  const team = Array.isArray(teams) ? teams[0]?.name : teams?.name;
  return [jobOf(u), team].filter(Boolean).join(" · ") || null;
};
/** The start date, when it is still ahead: somebody joining shows when, in place of their team. */
const startAhead = (u: UserRefDTO, today: string): string | null => {
  const hire = u.extras?.hireDate;
  return typeof hire === "string" && hire.slice(0, 10) >= today ? hire.slice(0, 10) : null;
};

const FIELD =
  "flex h-11 w-full min-w-0 items-center gap-2 rounded-control border border-field bg-card px-3 text-left text-body outline-none hover:bg-subtle focus-visible:border-accent focus-visible:shadow-focus";

/**
 * Start an onboarding or an offboarding in one window: the person, the process, the template, its people, and what
 * tasks it makes by phase. Nothing is written until Start; then the process opens.
 */
export function StartProcessModal({ open, type: initialType = "ONBOARDING", userId, onCloseAction }: Props) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const dates = useTaskDates();
  const router = useRouter();
  const invalidate = useInvalidateLifecycle();

  const [personId, setPersonId] = React.useState<string | null>(userId ?? null);
  const [type, setType] = React.useState<ProcessType>(initialType);
  const [templateId, setTemplateId] = React.useState("");
  const [manager, setManager] = React.useState<PickedUser | null>(null);
  const [mentor, setMentor] = React.useState<PickedUser | null>(null);
  const [mentorJob, setMentorJob] = React.useState<string | null>(null);
  const [hireDate, setHireDate] = React.useState("");
  // An offboarding of somebody with no last day: End employment opens over the window, and saving it starts.
  const [needsEnd, setNeedsEnd] = React.useState(false);
  const [ending, setEnding] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [mentorTasks, setMentorTasks] = React.useState<MentorTasks>("GIVE_TO_MANAGER");
  const [mentorAsked, setMentorAsked] = React.useState(false);
  /** What the welcome message lacks and was given here; written to the profile with the start. */
  const [answers, setAnswers] = React.useState<MessageAnswers>({});
  const [edits, setEdits] = React.useState<Record<string, Edit>>({});
  const [openPhase, setOpenPhase] = React.useState<Phase | null>(null);
  const [tried, setTried] = React.useState(false);
  const locale = useDisplayLocale();
  const [preview, setPreview] = React.useState<StartPreview | null>(null);
  const [refusal, setRefusal] = React.useState<{ code: string; message: string } | null>(null);
  const [loading, setLoading] = React.useState(false);
  /** Why the plan could not be drawn; asking again is Retry. */
  const [planError, setPlanError] = React.useState<string | null>(null);
  const [planRound, setPlanRound] = React.useState(0);
  /** Start was pressed before the plan came: it goes on once the plan is here. */
  const [startWaits, setStartWaits] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);

  const person = useUser(personId ?? "").data;
  const { data: templates, isLoading: templatesLoading } = useLifecycleTemplates(type, open);
  const usable = React.useMemo(() => (templates ?? []).filter((each) => !each.archivedAt), [templates]);

  React.useEffect(() => {
    if (!open) return;
    setPersonId(userId ?? null);
    setType(initialType);
    setMentor(null);
    setHireDate("");
    setEmail("");
    setEnding(false);
    setMentorTasks("GIVE_TO_MANAGER");
    setMentorAsked(false);
    setTried(false);
    setError(null);
    setPlanError(null);
    setStartWaits(false);
    setFieldErrors({});
  }, [open, userId, initialType]);

  // A new person or process starts the plan over; the manager follows the person's line manager.
  React.useEffect(() => {
    setTemplateId("");
    setAnswers({});
    setEdits({});
    setOpenPhase(null);
    setPreview(null);
    setPlanError(null);
    setStartWaits(false);
    setRefusal(null);
    setNeedsEnd(false);
  }, [personId, type]);
  const lineManager = person?.manager ?? null;
  React.useEffect(() => {
    setManager(lineManager ? picked(lineManager) : null);
    // The person's id and their manager's, not the object a refetch replaces.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person?.id, lineManager?.id]);
  React.useEffect(() => {
    if (!templateId && usable.length > 0) setTemplateId(usable[0].id);
  }, [templateId, usable]);

  const removed = React.useMemo(
    () => Object.entries(edits).filter(([, edit]) => edit.removed).map(([id]) => id).sort().join(","),
    [edits],
  );

  const request = React.useCallback(
    (withOverrides: boolean): StartProcessRequest => ({
      type,
      templateId,
      managerUserId: manager?.id ?? null,
      hireDate: hireDate || null,
      email: email.trim() || null,
      lastDay: null,
      mentorUserId: type === "ONBOARDING" ? mentor?.id ?? null : null,
      mentorTasks: type === "ONBOARDING" && !mentor ? mentorTasks : null,
      // The plan does not depend on them, so only the start carries them.
      profile: withOverrides ? answersFor(preview?.emptyFields, answers) : null,
      items: Object.entries(edits)
        .filter(([, edit]) => withOverrides || edit.removed)
        .map(([templateItemId, edit]): ItemOverride => ({
          templateItemId,
          removed: Boolean(edit.removed),
          assigneeKind: edit.assignee ? "SPECIFIC_USER" : null,
          assigneeUserId: edit.assignee?.id ?? null,
        })),
    }),
    [type, templateId, manager, hireDate, email, mentor, mentorTasks, edits, preview?.emptyFields, answers],
  );

  // The plan is asked again whenever what decides it changes; an answer to an older question is dropped.
  const asked = React.useRef(0);
  React.useEffect(() => {
    if (!open || !personId || !templateId) return;
    const ask = ++asked.current;
    setLoading(true);
    void answered(previewStartAction({ userId: personId, body: request(false) })).then((res) => {
      if (ask !== asked.current) return;
      setLoading(false);
      setPlanError(null);
      if (res.status === ActionStatus.SUCCESS && res.data) {
        setPreview(res.data);
        setRefusal(null);
        setNeedsEnd(false);
      } else if (res.code === errorCodes.lifecycle.OFFBOARDING_NEEDS_TERMINATION) {
        setPreview(null);
        setNeedsEnd(true);
      } else if (res.code && REFUSAL_CODES.has(res.code)) {
        setPreview(null);
        setRefusal({ code: res.code, message: res.errorMessage ?? "" });
      } else {
        setPlanError(res.errorMessage ?? fallbackErrorMessage());
      }
    });
    // Only what changes the plan, not every keystroke of the email.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, personId, type, templateId, manager?.id, mentor?.id, hireDate, mentorTasks, removed, planRound]);

  const unresolved = (task: PlannedTask) => {
    const edit = edits[task.templateItemId];
    if (edit?.removed || edit?.assignee) return false;
    return Boolean(task.assigneeProblem) || !task.assigneeUserId;
  };
  const kept = (preview?.tasks ?? []).filter((task) => !edits[task.templateItemId]?.removed);
  const needs = kept.filter(unresolved);
  const unfinishedForms = kept.filter((task) => task.accessProblem === "FORM_NOT_READY");
  const byPhase = new Map<Phase, PlannedTask[]>();
  for (const task of kept) {
    const phase = phaseOfOffset(type, task.dueKind, task.offsetDays);
    byPhase.set(phase, [...(byPhase.get(phase) ?? []), task]);
  }
  const tiles = phasesOf(type).filter((phase) => byPhase.has(phase));
  const mentorCount = preview?.mentorTaskCount ?? 0;
  const firstName = person ? givenName(person) : "";
  const pronoun = pronounSelect(person?.pronouns);
  const noAccount = type === "ONBOARDING" && (person?.accountStatus === "DRAFT" || person?.accountStatus === "INVITED");

  const start = async () => {
    setError(null);
    setFieldErrors({});
    if (!personId) {
      setFieldErrors({ person: t("startWindow.pickPerson") });
      return;
    }
    if (!templateId) {
      setFieldErrors({ templateId: t("start.chooseTemplate") });
      return;
    }
    // Everything asked below comes from the plan, so an older one or none at all is waited for.
    if (loading || planError) {
      if (!loading) {
        setPlanError(null);
        setLoading(true);
        setPlanRound((n) => n + 1);
      }
      setStartWaits(true);
      return;
    }
    if (needsEnd) {
      setEnding(true);
      return;
    }
    if (needs.length > 0) {
      setTried(true);
      return;
    }
    // With no mentor and tasks for one, the window asks once what becomes of them; Start again goes.
    if (type === "ONBOARDING" && !mentor && mentorCount > 0 && !mentorAsked) {
      setMentorAsked(true);
      return;
    }
    await go(personId);
  };
  const startNow = React.useRef(start);
  startNow.current = start;
  const planSettled = !loading && (preview !== null || needsEnd || refusal !== null || planError !== null);
  React.useEffect(() => {
    if (!startWaits || !planSettled) return;
    setStartWaits(false);
    if (!planError && !refusal) void startNow.current();
  }, [startWaits, planSettled, planError, refusal]);

  const go = async (who: string) => {
    setBusy(true);
    try {
      const res = await answered(startProcessAction({ userId: who, body: request(true) }));
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        if (res.code === errorCodes.lifecycle.OFFBOARDING_NEEDS_TERMINATION) {
          setNeedsEnd(true);
          setEnding(true);
        } else if (res.code && REFUSAL_CODES.has(res.code)) setRefusal({ code: res.code, message: res.errorMessage ?? "" });
        else if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) setFieldErrors(res.fieldErrors);
        else setError(res.errorMessage ?? null);
        return;
      }
      await invalidate();
      onCloseAction();
      router.push(`/processes/${res.data.id}`);
    } finally {
      setBusy(false);
    }
  };

  const dirty =
    (!userId && personId !== null) ||
    type !== initialType ||
    (templateId !== "" && templateId !== usable[0]?.id) ||
    (manager?.id ?? null) !== (lineManager?.id ?? null) ||
    mentor !== null ||
    hireDate !== "" ||
    email.trim() !== "" ||
    mentorTasks !== "GIVE_TO_MANAGER" ||
    Object.keys(answers).length > 0 ||
    Object.keys(edits).length > 0;
  const close = () => {
    if (!busy) onCloseAction();
  };

  // The preview stops asking once a value is typed, so a field already filled in stays on screen.
  const hireDateMissing = Boolean(preview?.hireDateRequired || fieldErrors.hireDate || hireDate);
  const emailMissing = Boolean(preview?.emailRequired || fieldErrors.email || email);
  const personLine = person
    ? type === "OFFBOARDING"
      ? person.terminationDate ? t("startWindow.lastDayOn", { date: dates.card(person.terminationDate) }) : person.jobName ?? null
      : person.hireDate && person.hireDate.slice(0, 10) >= isoToday()
        ? t("startWindow.startsOn", { date: dates.card(person.hireDate) })
        : person.jobName ?? null
    : null;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>
      <DialogContent unsaved={dirty} frame="simple" className="p-10 sm:max-w-[760px]" aria-describedby={undefined}>
        <DialogTitle className="pr-8">{t("startWindow.title")}</DialogTitle>
        <div className="mt-7 flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <RequiredLabel htmlFor="start-person" required>{t("startWindow.person")}</RequiredLabel>
            {userId ? (
              <div id="start-person" className={cn(FIELD, "hover:bg-card")}>
                <PersonValue name={person ? displayName(person) : ""} avatarUrl={person?.avatarUrl ?? null} line={personLine} />
              </div>
            ) : (
              <PersonMenu
                wide
                segment={PEOPLE}
                include={PEOPLE_EXTRAS}
                shows={canStart}
                subtitle={(u) => {
                  const starts = startAhead(u, isoToday());
                  if (!starts) return placeOf(u);
                  return [jobOf(u), t("startWindow.startsOn", { date: dates.card(starts) })].filter(Boolean).join(" · ");
                }}
                selectedId={personId}
                onPick={(next) => {
                  setPersonId(next.id);
                  setFieldErrors((all) => ({ ...all, person: "" }));
                }}
                trigger={
                  <button id="start-person" type="button" className={cn(FIELD, fieldErrors.person && "border-danger")}>
                    {personId && person ? (
                      <PersonValue name={displayName(person)} avatarUrl={person.avatarUrl} line={personLine} />
                    ) : (
                      <span className="flex-1 text-tertiary">{t("startWindow.searchPeople")}</span>
                    )}
                    <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                  </button>
                }
              />
            )}
            {fieldErrors.person && <FieldError>{fieldErrors.person}</FieldError>}
          </div>

          <div className="flex flex-col gap-2">
            <Label id="start-type">{t("startWindow.process")}</Label>
            <div role="radiogroup" aria-labelledby="start-type" className="grid grid-cols-2 gap-3">
              {(["ONBOARDING", "OFFBOARDING"] as const).map((each) => (
                <button
                  key={each}
                  type="button"
                  role="radio"
                  aria-checked={type === each}
                  onClick={() => setType(each)}
                  className={cn(
                    "flex h-16 items-center gap-3 rounded-card border bg-card px-3 text-left text-body font-medium text-primary outline-none focus-visible:shadow-focus",
                    type === each ? "border-2 border-accent bg-accent-subtle" : "border-divider hover:bg-subtle",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-control",
                      each === "ONBOARDING" ? "bg-process-onboarding-bg text-process-onboarding-icon" : "bg-process-offboarding-bg text-process-offboarding-icon",
                    )}
                  >
                    <Icon icon={each === "ONBOARDING" ? Login03Icon : Logout03Icon} size="sm" />
                  </span>
                  {t(`processType.${each}`)}
                </button>
              ))}
            </div>
            {noAccount && !refusal && (
              <p className="rounded-tint bg-mist px-3.5 py-3 text-label text-secondary">
                {t("startWindow.noAccount", { name: firstName, pronoun })}
              </p>
            )}
          </div>

          {refusal ? (
            <InlineAlert
              tone="pending"
              icon={Alert02Icon}
              title={refusal.message}
            />
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="start-template" required>{t("start.template")}</RequiredLabel>
                <ChoiceMenu<string>
                  label={t("start.template")}
                  className="w-(--radix-dropdown-menu-trigger-width)"
                  options={usable.map((each) => ({
                    value: each.id,
                    label: (
                      <span>
                        {each.name}
                        <span className="text-tertiary"> {t("startWindow.taskCount", { count: each.taskCount })}</span>
                      </span>
                    ),
                  }))}
                  value={templateId}
                  onChange={setTemplateId}
                  trigger={
                    <button id="start-template" type="button" className={cn(FIELD, fieldErrors.templateId && "border-danger")}>
                      {usable.find((each) => each.id === templateId) ? (
                        <span className="min-w-0 flex-1 truncate text-primary">
                          {usable.find((each) => each.id === templateId)?.name}
                          <span className="text-tertiary">
                            {" "}{t("startWindow.taskCount", { count: usable.find((each) => each.id === templateId)?.taskCount ?? 0 })}
                          </span>
                        </span>
                      ) : (
                        <span className="flex-1 text-tertiary">{t("shared.selectPlaceholder")}</span>
                      )}
                      <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                    </button>
                  }
                />
                {!templatesLoading && usable.length === 0 && <p className="text-hint text-tertiary">{t("start.noTemplates", { type })}</p>}
                {fieldErrors.templateId && <FieldError>{fieldErrors.templateId}</FieldError>}
              </div>

              <div className={cn("grid gap-4", type === "ONBOARDING" && "grid-cols-2")}>
                <div className="flex min-w-0 flex-col gap-2">
                  <RequiredLabel htmlFor="start-manager" required>{assigneeKindText(t, "ONBOARDING_MANAGER", type)}</RequiredLabel>
                  <PersonMenu
                    wide
                    selectedId={manager?.id}
                    onPick={setManager}
                    trigger={
                      <button id="start-manager" type="button" className={cn(FIELD, fieldErrors.managerUserId && "border-danger")}>
                        {manager ? (
                          <PersonValue
                            name={fullName(manager)}
                            avatarUrl={manager.avatarUrl ?? null}
                            line={manager.id === person?.manager?.id ? t("startWindow.lineManager") : null}
                          />
                        ) : (
                          <span className="flex-1 text-tertiary">{t("startWindow.pickManager")}</span>
                        )}
                        <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                      </button>
                    }
                  />
                  {fieldErrors.managerUserId && <FieldError>{fieldErrors.managerUserId}</FieldError>}
                </div>
                {type === "ONBOARDING" && (
                  <div className="flex min-w-0 flex-col gap-2">
                    <RequiredLabel htmlFor="start-mentor" required={false} sometimes>{t("assigneeKind.MENTOR")}</RequiredLabel>
                    <PersonMenu
                      wide
                      include={["job"]}
                      subtitle={(u) => (u.extras?.job as { name?: string } | undefined)?.name ?? null}
                      selectedId={mentor?.id}
                      onPick={(next, row) => {
                        setMentor(next);
                        setMentorJob((row.extras?.job as { name?: string } | undefined)?.name ?? null);
                        setMentorAsked(false);
                      }}
                      trigger={
                        <button id="start-mentor" type="button" className={FIELD}>
                          {mentor ? (
                            <PersonValue name={displayName(mentor)} avatarUrl={mentor.avatarUrl ?? null} line={mentorJob} />
                          ) : (
                            <span className="flex-1 text-tertiary">{t("startWindow.pickMentor")}</span>
                          )}
                          <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                        </button>
                      }
                    />
                  </div>
                )}
              </div>

              {type === "ONBOARDING" && !mentor && mentorAsked && mentorCount > 0 && (
                <>
                  <InlineAlert tone="pending" icon={Alert02Icon} title={t("startWindow.noMentor", { count: mentorCount })} />
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="start-mentor-tasks">{t("startWindow.mentorTasks")}</Label>
                    <ChoiceMenu<MentorTasks>
                      label={t("startWindow.mentorTasks")}
                      className="w-(--radix-dropdown-menu-trigger-width)"
                      options={[
                        { value: "GIVE_TO_MANAGER", label: t("startWindow.giveToManager") },
                        { value: "LEAVE_OUT", label: t("startWindow.leaveOut") },
                      ]}
                      value={mentorTasks}
                      onChange={setMentorTasks}
                      trigger={
                        <button id="start-mentor-tasks" type="button" className={FIELD}>
                          <span className="min-w-0 flex-1 truncate text-primary">
                            {mentorTasks === "GIVE_TO_MANAGER" ? t("startWindow.giveToManager") : t("startWindow.leaveOut")}
                          </span>
                          <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                        </button>
                      }
                    />
                  </div>
                </>
              )}

              {type === "ONBOARDING" && (preview?.emptyFields?.length ?? 0) > 0 && (
                <MessageFields personId={personId} fields={preview?.emptyFields ?? []} answers={answers} onChange={setAnswers} fieldClass={FIELD} />
              )}

              {hireDateMissing && (
                <div className={cn("grid gap-4", hireDateMissing && emailMissing && "grid-cols-2")}>
                  {hireDateMissing && type === "ONBOARDING" && (
                    <DateField
                      id="start-hire-date"
                      label={t("startWindow.startDate")}
                      hint={t("start.hireDateHint")}
                      value={hireDate}
                      onChange={setHireDate}
                      error={fieldErrors.hireDate}
                      placeholder={t("startWindow.chooseDate")}
                    />
                  )}
                  {emailMissing && type === "ONBOARDING" && (
                    <EmailField t={t} tCommon={tCommon} value={email} onChange={setEmail} error={fieldErrors.email} pronoun={pronoun} />
                  )}
                </div>
              )}
              {!hireDateMissing && emailMissing && type === "ONBOARDING" && (
                <EmailField t={t} tCommon={tCommon} value={email} onChange={setEmail} error={fieldErrors.email} pronoun={pronoun} />
              )}

              {needsEnd ? null : planError && !loading ? (
                <InlineAlert
                  tone="declined"
                  title={planError}
                  action={<Button type="button" variant="secondary" size="sm" onClick={() => setPlanRound((n) => n + 1)}>{tCommon("actions.retry")}</Button>}
                />
              ) : (loading && !preview) || (personId && templateId && !preview) ? (
                <div className="flex flex-col gap-2" aria-busy>
                  <span className="text-label font-medium text-primary">{t("startWindow.tasks")}</span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[0, 1, 2].map((i) => <span key={i} className="h-20 shimmer rounded-card bg-mist" />)}
                  </div>
                </div>
              ) : preview && tiles.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <span className="text-label font-medium text-primary">{t("startWindow.tasks")}</span>
                  <div className={cn("grid gap-2.5", tiles.length >= 5 ? "grid-cols-5" : tiles.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
                    {tiles.map((phase) => {
                      const tasks = byPhase.get(phase) ?? [];
                      const trouble = tasks.some(unresolved);
                      const on = openPhase === phase;
                      return (
                        <button
                          key={phase}
                          type="button"
                          aria-expanded={on}
                          onClick={() => setOpenPhase(on ? null : phase)}
                          className={cn(
                            "relative flex h-20 flex-col justify-end rounded-card px-4 pb-3 text-left outline-none focus-visible:shadow-focus",
                            trouble ? "bg-status-pending-bg" : on ? "bg-accent-subtle" : "bg-mist hover:bg-subtle",
                          )}
                        >
                          <Icon icon={on ? ArrowUp01Icon : ArrowDown01Icon} size="sm" className="absolute top-3 right-3 text-tertiary" />
                          <span className="font-heading text-section-title text-primary">{tasks.length}</span>
                          <span className={cn("truncate text-label", trouble ? "text-status-pending-text" : "text-secondary")}>
                            {t(`phases.${phase}`)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {openPhase && byPhase.has(openPhase) && (
                    <ul className="flex flex-col divide-y divide-divider border-y border-divider" data-test="phase-tasks">
                      {(byPhase.get(openPhase) ?? []).map((task) => (
                        <li key={task.templateItemId} className="flex items-center gap-3 py-2.5 text-body">
                          <span className="min-w-0 flex-1 truncate text-primary">{task.title}</span>
                          <span className="max-w-48 truncate text-secondary">
                            {edits[task.templateItemId]?.assignee
                              ? fullName(edits[task.templateItemId]?.assignee as PickedUser)
                              : task.assigneeName ?? assigneeKindText(t, task.assigneeKind === "LINE_MANAGER" ? "ONBOARDING_MANAGER" : task.assigneeKind, type)}
                          </span>
                          {task.dueDate && <span className="w-24 shrink-0 text-right text-tertiary">{dates.card(task.dueDate)}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}

              {unfinishedForms.length > 0 && (
                <InlineAlert tone="pending" icon={Alert02Icon} title={t("startWindow.formNotReady", { count: unfinishedForms.length })}>
                  {t("startWindow.formNotReadyBody", {
                    count: unfinishedForms.length,
                    titles: listInSentence(unfinishedForms.map((task) => `“${task.title}”`), "conjunction", locale),
                  })}
                </InlineAlert>
              )}

              {needs.length > 0 && (
                <div className="flex flex-col gap-3 rounded-card border border-divider p-4" data-test="needs-somebody">
                  <p className="text-body font-semibold text-primary">{t("startWindow.needs", { count: needs.length })}</p>
                  {needs.map((task) => (
                    <div key={task.templateItemId} className="flex flex-col gap-2">
                      <p className="text-label text-secondary">
                        {task.assigneeName && task.assigneeProblem
                          ? t("startWindow.needsLine", { title: task.title, name: task.assigneeName, problem: task.assigneeProblem })
                          : t("startWindow.needsNobody", { title: task.title })}
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <PersonMenu
                            wide
                            onPick={(next) => setEdits((all) => ({ ...all, [task.templateItemId]: { ...all[task.templateItemId], assignee: next } }))}
                            trigger={
                              <button type="button" className={cn(FIELD, tried && "border-danger")}>
                                <span className="flex-1 text-tertiary">{t("startWindow.choosePerson")}</span>
                                <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                              </button>
                            }
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setEdits((all) => ({ ...all, [task.templateItemId]: { ...all[task.templateItemId], removed: true } }))}
                        >
                          {t("startWindow.removeTask")}
                        </Button>
                      </div>
                    </div>
                  ))}
                  {tried && <FieldError>{t("startWindow.needsError")}</FieldError>}
                </div>
              )}
            </>
          )}

          <FormError message={error} />
        </div>

        <div className="mt-8 flex justify-end gap-2">
          <DialogCancel onClick={close} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
          {!refusal && (
            <Button type="button" loading={busy || startWaits} onClick={() => void start()}>
              {t("startWindow.start", { type })}
            </Button>
          )}
        </div>
        {/* Inside the window's content, so it opens over it as a nested window. */}
        {person && (
          <EndEmploymentWindow
            open={ending}
            user={person}
            firstName={firstName}
            onCloseAction={() => setEnding(false)}
            onSavedAction={() => {
              setNeedsEnd(false);
              void go(person.id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

/** A person in a field: the face, the name, and a grey "· starts Thu 24 Dec". */
const PersonValue: React.FC<{ name: string; avatarUrl: string | null; line: string | null }> = ({ name, avatarUrl, line }) => (
  <span className="flex min-w-0 flex-1 items-center gap-2">
    <PersonAvatar name={name} avatarUrl={avatarUrl} size={22} />
    <span className="truncate text-primary">{name}</span>
    {line && <span className="truncate text-tertiary">· {line}</span>}
  </span>
);

const DateField: React.FC<{
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder: string;
}> = ({ id, label, hint, value, onChange, error, placeholder }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <RequiredLabel htmlFor={id} required sometimes>{label}</RequiredLabel>
    <DatePicker id={id} value={value} onChange={onChange} clearable={false} placeholder={placeholder} invalid={Boolean(error)} ariaLabel={label} />
    {error ? <FieldError>{error}</FieldError> : <p className="text-hint text-tertiary">{hint}</p>}
  </div>
);

const EmailField: React.FC<{
  t: ReturnType<typeof useTranslations<"lifecycle">>;
  tCommon: ReturnType<typeof useTranslations<"common">>;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  pronoun: "she" | "he" | "other";
}> = ({ t, tCommon, value, onChange, error, pronoun }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <RequiredLabel htmlFor="start-email" required sometimes>{tCommon("fields.email")}</RequiredLabel>
    <Input id="start-email" type="email" className="h-11" placeholder={t("startWindow.emailPlaceholder")} value={value} onChange={(e) => onChange(e.target.value)} />
    {error ? <FieldError>{error}</FieldError> : <p className="text-hint text-tertiary">{t("startWindow.emailHint", { pronoun })}</p>}
  </div>
);

