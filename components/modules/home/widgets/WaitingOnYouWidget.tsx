"use client";

import { PersonName } from "@/components/ui/PersonName";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ArrowLeft02Icon, Calendar03Icon, CancelCircleIcon, Clock01Icon, FileTextIcon, FlashIcon, SignatureIcon, StarIcon, Task01Icon, TaskDone01Icon, IdCardIcon, UserEdit01Icon, FileImportIcon, Upload01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { useCanAccess } from "@/components/auth/useAccess";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { hubIcon } from "@/components/modules/hub/shared";
import { cn } from "@/lib/cn";
import { useDisplayLocale, useShortDates, momentDay } from "@/lib/date";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { dayAmountArgs, type TimeOffDecisionContext, type TimeOffRequest } from "@/models/timeOff";
import { leftOf } from "@/components/modules/timeOff/lib/balances";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";
import { AgainstPolicyLine } from "@/components/modules/timeOff/AgainstPolicy";
import { acceptedOf, isAgainstPolicy, useBrokenRuleWords } from "@/components/modules/timeOff/lib/brokenRules";
import { timeOffDecisionQueryKey, useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import { useApproveLeave } from "@/components/modules/timeOff/lib/useApproveLeave";
import { NEEDS_ACTION_INBOX_HREF } from "@/components/modules/notifications/utils/inboxFilters";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import { useWaitingOnMe } from "@/components/modules/notifications/hooks/useWaitingOnMe";
import { lifecycleQueryKeys } from "@/components/modules/lifecycle/hooks";
import { automationsHref } from "@/components/modules/automations/list";
import { useRunWords } from "@/components/modules/automations/runs";
import { useAutomationsWeek, useSaveHomeSettings } from "@/components/modules/home/hooks";
import {
  FactChip,
  PersonFace,
  SmallFooter,
  TWO_LINE_ROW,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetLink,
  WidgetSkeleton,
} from "@/components/modules/home/components/WidgetCard";
import { TICKABLE_KINDS, useTickTask } from "./MyTasksWidget";
import { agreementLineKey, buildDeck, cardKey, markRead, skipCard, type DeckCard } from "./waitingOnYouDeck";
import type { HomeWidgetProps } from "./catalogue";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { isOverdueRequest } from "@/components/modules/timeOff/lib/overdue";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { halfOf, hasPart, hoursOf } from "@/components/modules/timeOff/lib/dayParts";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { displayName, givenName } from "@/models/user/personName";
import { formatGender } from "@/models/user/gender";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { fillInDetailsHref, type AskedDetail, type ProfileChangeCard } from "@/models/profileChanges";
import { DeclineChangeDialog, useAnswerProfileChanges, useFieldNames } from "@/components/modules/profileChanges";
import { FinishProfileWindow } from "@/components/modules/organization/modules/profile/components/DetailsRequest";
import { skipFinishProfileAction } from "@/components/modules/firstRun/actions";
import { useAttributeText } from "@/components/modules/attributeField/reading";
import { TaskDescription } from "@/components/modules/tasks/components/TaskDescription";
import { useHint } from "@/components/modules/hints";

/** The most dashes under the title; past it, the counter alone. */
const MAX_DASHES = 9;
const LEAVE_MS = { approve: 240, skip: 300 } as const;

const KIND_ICON: Record<DeckCard["kind"], IconSvgElement> = {
  TIME_OFF: Calendar03Icon,
  CANCELLATION: Calendar03Icon,
  AUTOMATION: FlashIcon,
  TASK: TaskDone01Icon,
  REVIEW: StarIcon,
  AGREE: FileTextIcon,
  SIGN: SignatureIcon,
  HOURS: Clock01Icon,
  PROFILE: IdCardIcon,
  PROFILE_CHANGE: UserEdit01Icon,
  FAILED_RUN: CancelCircleIcon,
};


/** One request's decision context — who asked, who else is out, what is left after. Shared with the request in full. */
const useDecisionContext = (requestId: string | null) => useLeaveRequestContext(requestId, { staleTime: 30_000 });

/**
 * Every source of the deck. What waits on the reader is the one list (`/me/actions`) the inbox reads too; only HR's
 * failed runs, which are to read and not to do, come from the automations week.
 */
const useDeck = () => {
  const settings = useUserSettings();
  const canSeeAutomations = useCanAccess("SETTINGS.AUTOMATIONS", "VIEW");
  const waiting = useWaitingOnMe();
  const me = useCurrentUser();
  const week = useAutomationsWeek(canSeeAutomations);
  const save = useSaveHomeSettings();
  const queryClient = useQueryClient();
  const [skipped, setSkipped] = useState<string[]>([]);
  // Answered here and held on the server: gone from the deck at once, so nothing is left under the Undo toast.
  const [answered, setAnswered] = useState<string[]>([]);
  const stored = settings.data?.homeSkipped;
  useEffect(() => {
    if (stored) setSkipped(stored);
  }, [stored]);

  const deck = useMemo(
    () =>
      buildDeck({
        requests: waiting.data?.requests ?? [],
        tasks: waiting.data?.tasks ?? [],
        failedRuns: week.data?.failedToday ?? [],
        agreements: waiting.data?.agreements ?? [],
        envelopes: waiting.data?.envelopes ?? [],
        hours: waiting.data?.hours ?? null,
        userId: me.userId,
        profileFields: waiting.data?.profileFields ?? [],
        profileChanges: waiting.data?.profileChanges ?? [],
        skipped,
      }).filter((card) => !answered.includes(card.key)),
    [waiting.data, week.data, skipped, answered, me.userId],
  );

  const keep = (next: string[]) => {
    setSkipped(next);
    // Kept for this person between visits; a save that fails only loses the order.
    save.mutate({ homeSkipped: next }, { onError: () => undefined });
  };
  const undoAnswer = (key: string) => setAnswered((keys) => keys.filter((k) => k !== key));
  const putProfileAway = async () => {
    setAnswered((keys) => [...keys, cardKey.profile]);
    const result = await skipFinishProfileAction();
    if (result.status !== ActionStatus.SUCCESS) {
      undoAnswer(cardKey.profile);
      showActionError(result);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() });
  };
  const skip = (key: string) => (key === cardKey.profile ? void putProfileAway() : keep(skipCard(skipped, key, deck)));
  // A failed run's Mark as read: a permanent skip of that run, in the same list.
  const read = (key: string) => keep(markRead(skipped, key));

  return {
    deck,
    skip,
    read,
    answer: (key: string) => setAnswered((keys) => [...keys, key]),
    undo: undoAnswer,
    loading: waiting.isLoading,
    error: waiting.error,
    runsUnread: week.isError && !week.data,
    refetch: () => {
      void waiting.refetch();
    },
    refetchRuns: () => {
      void week.refetch();
    },
  };
};

/**
 * The decisions Home can take, each held on the server with Undo. Each resolves once the deck is read again (the
 * server leaves an answered card out), or is refused and the card stays.
 */
const useAnswers = () => {
  const t = useTranslations("home");
  const queryClient = useQueryClient();
  const invalidateLeave = useInvalidateLeave();
  const approveLeave = useApproveLeave();
  const tickTask = useTickTask();
  const { approve: approveChange } = useAnswerProfileChanges();
  // An automation's approval is a task: the one list and the reader's tasks.
  const invalidateApproval = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() }),
      queryClient.invalidateQueries({ queryKey: lifecycleQueryKeys.myTasksRoot }),
    ]);

  return {
    approve: (card: DeckCard, accepted: ReturnType<typeof acceptedOf>, release: () => void): Promise<boolean> => {
      // Undone, or its moment passed: the deck is the server's again, so an answer refused at its moment is back.
      const back = { onUndone: release, onSettled: release };
      switch (card.kind) {
        case "TIME_OFF":
          return approveLeave(
            { requestId: card.request.id, version: card.request.version, ...accepted },
            back,
          );
        case "CANCELLATION": {
          const asked = queryClient.getQueryData<TimeOffDecisionContext>(timeOffDecisionQueryKey(card.request.id));
          return holdWithUndo({
            kind: "TIME_OFF_CANCELLATION_CONFIRM",
            targetId: card.request.id,
            message: t("waitingOnYou.toasts.cancellationApproved", { name: asked?.requesterGivenName || asked?.requesterName || t("card.unnamed") }),
            ...back,
            invalidate: invalidateLeave,
          });
        }
        case "AUTOMATION":
          return holdWithUndo({
            kind: "AUTOMATION_APPROVAL_APPROVE",
            targetId: card.task.id,
            message: t("waitingOnYou.toasts.automationApproved", {
              task: card.task.title,
              hasPerson: card.task.subject?.name ? "yes" : "no",
              person: card.task.subject?.name ?? "",
            }),
            ...back,
            invalidate: invalidateApproval,
          });
        case "PROFILE_CHANGE":
          return approveChange(card.change.person.id, card.change.fields.map((f) => f.id));
        default:
          return Promise.resolve(false);
      }
    },
    markDone: (card: DeckCard): Promise<unknown> => (card.kind === "TASK" ? tickTask(card.task) : Promise.resolve()),
  };
};

/** Where a card opens: its request (in full over Home), its task, its review step, its failed run. */
const hrefOf = (card: DeckCard, leaveHref: (requestId: string) => string) => {
  switch (card.kind) {
    case "TIME_OFF":
    case "CANCELLATION":
      return leaveHref(card.request.id);
    case "REVIEW":
      return card.task.kind === "REVIEW" ? `/reviews/write/by-task/${card.task.id}` : `/reviews/steps/by-task/${card.task.id}`;
    case "FAILED_RUN":
      return automationsHref.seeWhy(card.run.ruleId, card.run.id);
    case "AGREE":
      return `/hub/handbook/${card.agreement.pageId}`;
    case "SIGN":
      return `/documents/sign/${card.envelope.id}`;
    case "HOURS":
      return `/organization/people/${card.userId}/attendance?${new URLSearchParams({ day: card.hours.days[0], log: "1" }).toString()}`;
    case "PROFILE":
      return `/organization/people/${card.userId}/personal`;
    case "PROFILE_CHANGE":
      return `/organization/people/${card.change.person.id}/personal`;
    case "TASK":
      if (card.task.source === "DETAILS") return fillInDetailsHref(card.task.subject.id);
      if (card.task.kind === "QUESTIONNAIRE" && card.task.formRecipientId) return `/forms/answer/${card.task.formRecipientId}`;
      // A signature waiting: Sign opens the signing screen, not the task list.
      if (card.task.kind === "SIGN" && card.task.envelopeId) return `/documents/sign/${card.task.envelopeId}`;
      // A request for a document: the tab of the person it is about, with the request's
      // upload open at once — for whoever is asked to upload, the person or someone else.
      if (card.task.kind === "DOCUMENT" && card.task.processId === null) {
        return `/organization/people/${card.task.subject.id}/documents?request=${card.task.id}`;
      }
      return "/tasks";
    default:
      return "/tasks";
  }
};

/** A leave type's name inside a sentence: "vacation", "parental leave" — company data, lower-cased only. */
const typeWord = (name: string | null | undefined, locale: string | undefined) => (name ? name.toLocaleLowerCase(locale) : "");

/** The request's policy by its own name; the leave type's name only while the policies load or the policy is gone. */
const usePolicyName = (context: { request: { policyId: string }; leaveTypeName?: string | null } | undefined) => {
  const policies = useTimeOffPolicies();
  if (!context) return null;
  return (policies.data ?? []).find((p) => p.id === context.request.policyId)?.name ?? context.leaveTypeName ?? null;
};

/** The emergency contacts are one detail to give here, whatever the profile's section holds. */
const finishFields = (fields: AskedDetail[], emergencyContact: string): AskedDetail[] =>
  fields.map((field) => (field.sectionKey === "EMERGENCY" ? { ...field, label: emergencyContact, sectionLabel: emergencyContact } : field));

/** What a colleague asks to change, on one line: a number is named by its ending alone. */
const useChangeLine = () => {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const textOf = useAttributeText();
  const locale = useDisplayLocale();
  return ({ fields }: ProfileChangeCard) => new Intl.ListFormat(locale, { type: "unit" }).format(fields.map((f) => {
    if (f.empties) return t("waitingOnYou.profileChange.removed", { field: f.label });
    if (f.ending) return t("waitingOnYou.profileChange.ending", { field: f.label, ending: f.ending });
    const text = f.type === "SELECT" && typeof f.value === "string" ? formatGender(tCommon, f.value) : textOf(f.type, f.value);
    return t("waitingOnYou.profileChange.value", { field: f.label, value: text ?? "" });
  }));
};

/** Whole days from `from` to `to`, both ISO dates. */
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

/**
 * A card's header: the person or the object, then what it is about. While a time-off card's context loads the name is
 * a skeleton — "Someone" would read as an answer.
 */
const CardHeader: React.FC<{
  face?: string | null;
  /** The person the card is about. The header is itself the card's link, so the name stays plain: links cannot nest. */
  personId?: string | null;
  name: React.ReactNode;
  line: React.ReactNode;
  loading?: boolean;
}> = ({
  face,
  personId,
  name,
  line,
  loading,
}) => (
  <span className="flex min-w-0 flex-1 flex-col">
    {loading ? (
      <Skeleton className="my-0.5 h-3.5 w-40" />
    ) : (
      <span className="flex min-w-0 items-center gap-1.5 text-body leading-[18px] font-semibold text-primary">
        {face && <PersonFace name={face} size={20} />}
        <PersonName id={personId} name={name} linked={false} className="truncate" />
      </span>
    )}
    {line && <span className="truncate text-label font-normal text-tertiary">{line}</span>}
  </span>
);

/** One card of the deck, its front face: the kind, who and what, the main line, the facts, and the actions. */
const DecisionCard: React.FC<{
  card: DeckCard;
  leaving: "approve" | "skip" | null;
  preview?: boolean;
  /** What the button's "Approve anyway" agreed to; nothing where it said "Approve". */
  onApprove: (accepted: ReturnType<typeof acceptedOf>) => void;
  /** Absent for the only card: there is nothing to skip to. */
  onSkip?: () => void;
  onDone: () => void;
  onRead: () => void;
}> = ({ card, leaving, preview, onApprove, onSkip, onDone, onRead }) => {
  const t = useTranslations("home");
  const tTimeOff = useTranslations("timeOff");
  const tLeave = useTranslations("leave");
  const router = useRouter();
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
  const words = useRunWords();
  const ruleWords = useBrokenRuleWords();
  const { userId } = useCurrentUser();
  const today = useCompanyToday();
  const context = useDecisionContext(card.kind === "TIME_OFF" || card.kind === "CANCELLATION" ? card.request.id : null);
  const policyName = usePolicyName(context.data);
  const leaveHref = useLeaveRequestHref();
  const changeLine = useChangeLine();
  const [declining, setDeclining] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const { list: listOf } = useFieldNames();
  const tab = preview ? -1 : undefined;
  const asker = context.data?.requesterGivenName;
  const approveHint = useHint("first-approval", card.kind === "TIME_OFF" && !preview && !leaving && !declining && Boolean(asker), {
    of: card.key,
    values: { name: asker ?? "", skip: onSkip ? "yes" : "no" },
  });

  let header: React.ReactNode = null;
  let when = "";
  let main = "";
  let under: React.ReactNode = null;
  let actions: React.ReactNode = null;
  let tile: IconSvgElement = KIND_ICON[card.kind];

  if (card.kind === "TIME_OFF" || card.kind === "CANCELLATION") {
    const inHours = card.request.unit === "HOURS";
    const days = tTimeOff(inHours ? "amount.hours" : "amount.days", dayAmountArgs(card.request.requestedAmount));
    const type = typeWord(policyName, locale);
    const name = context.data?.requesterName ?? t("card.unnamed");
    header = (
      <CardHeader
        loading={!context.data}
        face={name}
        personId={card.request.userId}
        name={name}
        line={t(card.kind === "CANCELLATION" ? "waitingOnYou.wantsToCancel" : "waitingOnYou.wantsTimeOff", {
          days,
          hasType: type ? "yes" : "no",
          type,
        })}
      />
    );
    when = dates.ago(card.request.createdAt);
    // "Thu 19 → Sat 21 Nov", or with a half "Thu 19 Nov second half → Sat 21 Nov".
    main = spanText(spanOf(card.request), { weekday: true, hideYear: true }).replace(" – ", " → ");
    const peer = context.data?.peersAway?.[0];
    if (peer) {
      const peerName = displayName(peer);
      // The first day both are away, with the colleague's half when that day is an edge of theirs ("11 Dec, first half").
      const day = peer.startDate > card.request.startDate ? peer.startDate : card.request.startDate;
      const part = (day === peer.startDate ? halfOf(peer.startPart) : undefined) ?? (day === peer.endDate ? halfOf(peer.endPart) : undefined);
      const date = spanText(
        hoursOf(peer) ? spanOf(peer) : { start: day, end: day, startPart: part, endPart: part },
        { hideYear: true },
      );
      under = (
        <p className="mt-0.5 flex min-w-0 items-center gap-2 text-label font-normal text-status-pending-text">
          <PersonFace name={peerName} avatarUrl={peer.avatarUrl} size={20} />
          <span className="truncate">
            {peer.teamName
              ? t("waitingOnYou.alsoOutTeam", { name: givenName(peer), team: peer.teamName, date })
              : t("waitingOnYou.alsoOut", { name: givenName(peer), date })}
          </span>
        </p>
      );
    } else {
      const balance = context.data?.balance;
      under = (
        <span className="mt-2 flex flex-wrap gap-1.5">
          <FactChip>
            {context.data?.workingDays && !inHours
              ? t("waitingOnYou.workingDays", dayAmountArgs(card.request.requestedAmount))
              : days}
          </FactChip>
          {/* A waiting request is not counted yet — what is left after it is the balance minus what waits. */}
          {balance && card.kind === "TIME_OFF" && (
            <FactChip>{t("waitingOnYou.leftAfter", { left: tTimeOff(inHours ? "amount.hours" : "amount.days", dayAmountArgs(leftOf(balance, 0))) })}</FactChip>
          )}
        </span>
      );
    }
    if (isOverdueRequest(card.request, today)) {
      under = (
        <>
          <StatusBadge status="declined" size="sm" className="mt-1" label={tLeave("status.overdue")} />
          {under}
        </>
      );
    }
    // Why the button says "anyway" is the one thing said under the dates; the rest is on the request itself.
    const against = card.kind === "TIME_OFF" && isAgainstPolicy(context.data);
    if (against) {
      under = (
        <AgainstPolicyLine
          className="mt-1"
          detail={ruleWords.brief(context.data?.brokenRules ?? [], context.data?.requesterGivenName || name)}
        />
      );
    }
    actions = (
      <>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          tabIndex={tab}
          onClick={() => (card.kind === "TIME_OFF" ? setDeclining(true) : router.push(leaveHref(card.request.id)))}
        >
          {t("waitingOnYou.decline")}
        </Button>
        <Button
          type="button"
          {...(card.kind === "TIME_OFF" ? approveHint : {})}
          variant="approve"
          size="sm"
          tabIndex={tab}
          loading={leaving === "approve"}
          onClick={() => onApprove(acceptedOf(context.data))}
        >
          {leaving === "approve"
            ? t("waitingOnYou.approving")
            : against
              ? t("waitingOnYou.approveAnyway")
              : t("waitingOnYou.approve")}
        </Button>
      </>
    );
  } else if (card.kind === "AUTOMATION") {
    header = <CardHeader name={t("waitingOnYou.automation")} line={t("waitingOnYou.automationWaits")} />;
    main = card.task.title;
    under = card.task.subject?.name ? <p className="mt-0.5 truncate text-label font-normal text-tertiary">{card.task.subject.name}</p> : null;
    actions = (
      <>
        <Button type="button" variant="secondary" size="sm" tabIndex={tab} onClick={() => router.push("/tasks")}>
          {t("waitingOnYou.decline")}
        </Button>
        <Button type="button" variant="approve" size="sm" tabIndex={tab} loading={leaving === "approve"} onClick={() => onApprove(acceptedOf(null))}>
          {leaving === "approve" ? t("waitingOnYou.approving") : t("waitingOnYou.approve")}
        </Button>
      </>
    );
  } else if (card.kind === "TASK" || card.kind === "REVIEW") {
    const task = card.task;
    const process = task.processType ? t(`processes.types.${task.processType}`) : "";
    const self = Boolean(userId) && task.subject?.id === userId;
    // Never the reader's own name.
    const person = self ? "" : task.subject?.name ?? "";
    // A review card is titled "Review", its cycle on the line under it (the review task carries the cycle's
    // name as its description); no question count, and no "Write your self review", which the card already says.
    const cycle = card.kind === "REVIEW" ? task.description?.trim() ?? "" : "";
    const from = card.kind === "REVIEW" ? cycle : process;
    const line =
      from || person
        ? t("waitingOnYou.taskFrom", { hasProcess: from ? "yes" : "no", process: from, hasPerson: person ? "yes" : "no", person })
        : "";
    header = <CardHeader name={card.kind === "REVIEW" ? t("waitingOnYou.kinds.review") : task.title} line={line} />;
    const left = task.dueDate ? daysBetween(today, task.dueDate) : null;
    // A signature a task stands for reads as one sent from a profile: the signature tile, "Sign by Wed, 17 Dec".
    const signTask = card.kind === "TASK" && task.kind === "SIGN";
    if (signTask) {
      tile = SignatureIcon;
      const sender = task.requestedBy?.name ?? "";
      header = <CardHeader name={task.title} line={t("waitingOnYou.toSignFrom", { hasSender: sender ? "yes" : "no", sender })} />;
    }
    // A doctor's note: which time off it is for, and why it is asked for.
    const note = card.kind === "TASK" && task.kind === "DOCUMENT" ? task.timeOff : null;
    if (note) {
      tile = FileImportIcon;
      header = <CardHeader name={task.title} line={t("waitingOnYou.noteFor", { policy: note.policyName })} />;
    }
    // A form sent to the reader: "Fill in a form" over its name, the due day in the warning colour, Open to answer it.
    const formTask = card.kind === "TASK" && task.kind === "QUESTIONNAIRE" && Boolean(task.formRecipientId);
    if (formTask) {
      tile = Task01Icon;
      when = task.createdAt ? dates.ago(task.createdAt) : "";
      header = (
        <CardHeader
          name={t("waitingOnYou.fillInForm")}
          line={task.formQuestionCount != null ? t("waitingOnYou.formQuestions", { count: task.formQuestionCount }) : ""}
        />
      );
    }
    // Somebody asked the reader to fill in their details: who, by when, and their words.
    const details = card.kind === "TASK" && task.source === "DETAILS";
    if (details) {
      tile = IdCardIcon;
      when = task.createdAt ? dates.ago(task.createdAt) : "";
      header = <CardHeader name={task.title} line={task.requestedBy?.name ? t("waitingOnYou.detailsFrom", { name: task.requestedBy.name }) : ""} />;
    }
    const answered = formTask ? task.formAnsweredCount ?? 0 : 0;
    if (answered > 0) {
      tile = Task01Icon;
      header = <CardHeader name={task.title} line={t("waitingOnYou.fillInForm")} />;
      main = t("waitingOnYou.formAnswered", { answered, total: task.formQuestionCount ?? answered });
    } else if (formTask) {
      main = task.title;
    } else if (signTask && task.dueDate && !(task.dueReached && task.dueDate < today)) {
      main = t("waitingOnYou.signBy", { date: dates.date(task.dueDate, { weekday: true, hideYear: true }) });
    } else if (task.dueReached && task.dueDate && task.dueDate < today) {
      main = t("waitingOnYou.taskOverdue", { date: dates.date(task.dueDate, { weekday: true, hideYear: true }) });
    } else if (card.kind === "REVIEW") {
      main = t("waitingOnYou.reviewDue", { hasDate: left === null ? "no" : "yes", count: Math.max(0, left ?? 0) });
    } else {
      main = t("waitingOnYou.taskDue", {
        hasDate: task.dueDate ? "yes" : "no",
        isToday: left === 0 ? "yes" : "no",
        date: task.dueDate ? dates.date(task.dueDate, { weekday: true, hideYear: true }) : "",
      });
    }
    if (answered > 0) {
      under = (
        <p className="mt-0.5 truncate text-label font-normal text-secondary">
          {task.dueDate
            ? t("waitingOnYou.formKeptDue", { date: dates.date(task.dueDate, { weekday: true, hideYear: true }) })
            : t("waitingOnYou.formKept")}
        </p>
      );
    } else if (formTask) {
      under = task.dueDate ? (
        <p className="mt-0.5 truncate text-label font-normal text-status-pending-text">
          {t("waitingOnYou.formDue", { date: dates.date(task.dueDate, { weekday: true, hideYear: true }) })}
        </p>
      ) : null;
    } else if (details) {
      under = task.description ? (
        <p className="mt-1.5 line-clamp-2 border-l-2 border-field pl-3 text-label font-normal text-secondary">{task.description}</p>
      ) : null;
    } else if (card.kind === "REVIEW") {
      under = self ? (
        <span className="mt-2 flex flex-wrap gap-1.5">
          <FactChip>{t("waitingOnYou.managerSeesAfter")}</FactChip>
        </span>
      ) : null;
    } else if (note && task.description) {
      under = <p className="mt-0.5 line-clamp-2 text-label font-normal text-tertiary"><TaskDescription task={task} /></p>;
    } else if (task.requestedBy?.name && !signTask) {
      under = <p className="mt-0.5 truncate text-label font-normal text-tertiary">{t("waitingOnYou.assignedBy", { name: task.requestedBy.name })}</p>;
    }
    actions =
      card.kind === "TASK" && !details && TICKABLE_KINDS.has(task.kind) ? (
        <Button glyph="complete" type="button" size="sm" tabIndex={tab} onClick={onDone}>
          {t("waitingOnYou.markDone")}
        </Button>
      ) : (
        <Button asChild size="sm" tabIndex={tab}>
          {formTask ? (
            <Link href={hrefOf(card, leaveHref)}>{answered > 0 ? t("waitingOnYou.continue") : t("waitingOnYou.open")}</Link>
          ) : details ? (
            <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.fillIn")}</Link>
          ) : card.kind === "TASK" && task.kind === "SIGN" ? (
            <Link href={hrefOf(card, leaveHref)}>
              <Icon icon={SignatureIcon} size="sm" />
              {t("waitingOnYou.sign")}
            </Link>
          ) : note ? (
            <Link href={hrefOf(card, leaveHref)}>
              <Icon icon={Upload01Icon} size="sm" />
              {t("waitingOnYou.upload")}
            </Link>
          ) : (
            <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.start")}</Link>
          )}
        </Button>
      );
  } else if (card.kind === "AGREE") {
    // No agreeing from Home: the button only opens the page, where the person agrees after reading it.
    const agreement = card.agreement;
    tile = hubIcon(agreement.icon);
    // A page never agreed to has no second line — its name and the card's own action; "was updated" stays
    // for a new version of a page agreed to before.
    const lineKey = agreementLineKey(agreement);
    header = <CardHeader name={agreement.title} line={lineKey ? t(`waitingOnYou.${lineKey}`) : null} />;
    main = agreement.overdue
      ? t("waitingOnYou.agreeOverdue", { date: dates.date(agreement.dueOn, { weekday: true, hideYear: true }) })
      : agreement.dueOn
        ? t("waitingOnYou.agreeBy", { date: dates.date(agreement.dueOn, { weekday: true, hideYear: true }) })
        : t("waitingOnYou.readAndAgree");
    actions = (
      <Button asChild size="sm" tabIndex={tab}>
        <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.readAndAgree")}</Link>
      </Button>
    );
  } else if (card.kind === "HOURS") {
    // Nobody is named: not who pressed Remind, not who sent it.
    const days = card.hours.days;
    header = <CardHeader name={t("waitingOnYou.hours.title")} line={t("waitingOnYou.hours.reminder")} />;
    when = dates.day(card.hours.remindedOn, { lowercase: true, hideYear: true });
    main = t("waitingOnYou.hours.missing", { count: days.length });
    under = (
      <p className="mt-0.5 line-clamp-2 text-label font-normal text-tertiary">
        {days.map((day) => dates.date(day, { weekday: true, hideYear: true })).join(", ")}
      </p>
    );
    actions = (
      <Button asChild size="sm" tabIndex={tab}>
        <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.hours.log")}</Link>
      </Button>
    );
  } else if (card.kind === "PROFILE_CHANGE") {
    const { change } = card;
    const name = change.person.name ?? change.firstName;
    header = <CardHeader face={name} personId={change.person.id} name={name} line={t("waitingOnYou.profileChange.wants", { what: change.what })} />;
    when = dates.ago(change.askedAt);
    main = change.fields.every((f) => f.empties)
      ? t("waitingOnYou.profileChange.remove", { what: change.what })
      : change.bank && change.fields.some((f) => f.systemKey === "IBAN")
        ? t("waitingOnYou.profileChange.bankAccount")
        : t("waitingOnYou.profileChange.new", { what: change.what });
    under = <p className="mt-0.5 line-clamp-2 text-label font-normal text-tertiary">{changeLine(change)}</p>;
    actions = (
      <>
        <Button type="button" variant="secondary" size="sm" tabIndex={tab} onClick={() => setDeclining(true)}>
          {t("waitingOnYou.decline")}
        </Button>
        <Button type="button" variant="approve" size="sm" tabIndex={tab} loading={leaving === "approve"} onClick={() => onApprove(acceptedOf(null))}>
          {leaving === "approve" ? t("waitingOnYou.approving") : t("waitingOnYou.approve")}
        </Button>
      </>
    );
  } else if (card.kind === "PROFILE") {
    header = <CardHeader name={t("waitingOnYou.profile.title")} line={t("waitingOnYou.profile.from")} />;
    main = t("waitingOnYou.profile.fieldsLeft", { count: card.fields.length });
    under = (
      <p className="mt-1.5 line-clamp-2 border-l-2 border-field pl-3 text-label font-normal text-secondary">
        {listOf(finishFields(card.fields, t("waitingOnYou.profile.emergencyContact")))}
      </p>
    );
    actions = (
      <Button type="button" size="sm" tabIndex={tab} onClick={() => setFinishing(true)}>
        {t("waitingOnYou.fillIn")}
      </Button>
    );
  } else if (card.kind === "SIGN") {
    // Signing is never done on Home: the document has to be read first, on its own screen.
    const envelope = card.envelope;
    const lastDay = envelope.expiresAt ? momentDay(envelope.expiresAt) : null;
    // Its sender by name; the product never says "HR".
    header = (
      <CardHeader
        name={envelope.title}
        line={t("waitingOnYou.toSignFrom", { hasSender: envelope.sentByName ? "yes" : "no", sender: envelope.sentByName ?? "" })}
      />
    );
    when = dates.ago(envelope.sentAt);
    main = lastDay ? t("waitingOnYou.signBy", { date: dates.date(lastDay, { weekday: true, hideYear: true }) }) : envelope.title;
    actions = (
      <Button asChild size="sm" tabIndex={tab}>
        <Link href={hrefOf(card, leaveHref)}>
          <Icon icon={SignatureIcon} size="sm" />
          {t("waitingOnYou.sign")}
        </Link>
      </Button>
    );
  } else {
    header = <CardHeader name={t("waitingOnYou.automation")} line={t("waitingOnYou.didntRun")} />;
    when = t("card.today");
    main = card.run.ruleName ?? "";
    under = (
      <span className="mt-0.5 line-clamp-2 block text-label font-normal text-status-declined-text">
        {t("waitingOnYou.runLine", {
          hasPerson: card.run.person?.name ? "yes" : "no",
          person: card.run.person?.name ?? "",
          reason: words.reason(card.run.reason) ?? "",
        })}
      </span>
    );
    // Mark as read: the run leaves this person's deck for good.
    actions = (
      <>
        <Button type="button" variant="secondary" size="sm" tabIndex={tab} onClick={onRead}>
          {t("waitingOnYou.markAsRead")}
        </Button>
        <Button asChild size="sm" tabIndex={tab}>
          <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.fixIt")}</Link>
        </Button>
      </>
    );
  }

  const href = hrefOf(card, leaveHref);
  return (
    <article
      data-deck-leaving={leaving ?? undefined}
      className="relative flex h-full flex-col gap-1 rounded-panel bg-card px-5 py-[18px] shadow-deck"
    >
      <Link href={href} tabIndex={tab} className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-control",
            card.kind === "FAILED_RUN" ? "bg-status-declined-bg text-status-declined-text" : "bg-accent-subtle text-accent-text",
          )}
        >
          <Icon icon={tile} size="md" />
        </span>
        {header}
        {when && <span className="shrink-0 text-hint leading-5 text-tertiary">{when}</span>}
      </Link>
      <Link href={href} tabIndex={tab} className="mt-3.5 truncate text-deck-line tracking-[-0.02em] text-primary">
        {main}
      </Link>
      {context.isLoading && (card.kind === "TIME_OFF" || card.kind === "CANCELLATION") ? <Skeleton className="mt-2 h-5 w-3/5" /> : under}
      <div className="mt-auto flex items-center justify-between gap-2">
        {onSkip && (
          <button
            type="button"
            tabIndex={tab}
            onClick={onSkip}
            className="inline-flex items-center gap-1 text-label leading-5 text-secondary transition-colors duration-100 hover:text-primary"
          >
            <Icon icon={ArrowLeft02Icon} size="sm" className="size-3.5" />
            {t("waitingOnYou.skip")}
          </button>
        )}
        <span className="ml-auto flex gap-2">{actions}</span>
      </div>
      {card.kind === "PROFILE" && finishing && (
        <FinishProfileWindow
          userId={card.userId}
          fields={finishFields(card.fields, t("waitingOnYou.profile.emergencyContact"))}
          onCloseAction={() => setFinishing(false)}
        />
      )}
      {card.kind === "PROFILE_CHANGE" && declining && (
        <DeclineChangeDialog
          userId={card.change.person.id}
          firstName={card.change.firstName}
          what={card.change.what}
          value={changeLine(card.change)}
          ids={card.change.fields.map((f) => f.id)}
          onClose={() => setDeclining(false)}
        />
      )}
      {card.kind === "TIME_OFF" ? (
        <DeclineLeaveDialog
          target={declining
            ? {
                requestId: card.request.id,
                version: card.request.version,
                startDate: card.request.startDate,
                endDate: card.request.endDate,
                startPart: card.request.startPart,
                endPart: card.request.endPart,
                fromHour: card.request.fromHour,
                toHour: card.request.toHour,
                policyName,
                firstName: context.data?.requesterGivenName ?? context.data?.requesterName ?? null,
              }
            : null}
          onClose={() => setDeclining(false)}
        />
      ) : null}
    </article>
  );
};

/** The deck (Large): one card at a time, up to two behind it, the counter and a dash per card. */
const DecisionDeck: React.FC<{
  deck: DeckCard[];
  preview?: boolean;
  onSkip: (key: string) => void;
  onRead: (key: string) => void;
  onAnswered: (key: string) => void;
  onUndone: (key: string) => void;
}> = ({ deck, preview, onSkip, onRead, onAnswered, onUndone }) => {
  const t = useTranslations("home");
  const answers = useAnswers();
  const [leaving, setLeaving] = useState<{ key: string; how: "approve" | "skip" } | null>(null);
  // Which card of the round the front one is: Skip moves on, past the last it starts again; an answered card leaves.
  const [seen, setSeen] = useState(1);
  const at = Math.min(seen, deck.length);
  const front = deck[0];
  const behind = Math.min(2, deck.length - 1);

  /**
   * The card animates away while its answer goes out. It stays the front card until the deck is read again — the
   * server leaves an answered card out — so a refused answer simply brings it back.
   */
  const leave = (how: "approve" | "skip", then: () => unknown) => {
    if (!front || leaving) return;
    setLeaving({ key: front.key, how });
    const animated = new Promise((resolve) => setTimeout(resolve, LEAVE_MS[how]));
    void Promise.all([animated, Promise.resolve().then(then)])
      .catch(() => undefined)
      .finally(() => setLeaving(null));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span className="shrink-0 text-label leading-5 font-semibold text-accent-text">{t("waitingOnYou.counter", { at, count: deck.length })}</span>
        {deck.length <= MAX_DASHES && (
          <span className="flex flex-1 gap-1" aria-hidden>
            {deck.map((card, i) => (
              <span key={card.key} className={cn("h-1 flex-1 rounded-pill", i === at - 1 ? "bg-accent" : "bg-divider")} />
            ))}
          </span>
        )}
      </div>
      <div className="relative min-h-0 flex-1 pr-5 pb-3">
        {behind >= 2 && (
          <span aria-hidden className="absolute inset-0 translate-x-[18px] translate-y-[10px] rotate-[3.5deg] rounded-panel bg-accent-subtle" />
        )}
        {behind >= 1 && (
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 translate-x-[9px] translate-y-[5px] rotate-[1.75deg] rounded-panel border",
              behind >= 2 ? "border-divider bg-card" : "border-accent-muted bg-accent-subtle",
            )}
          />
        )}
        {front && (
          <DecisionCard
            key={front.key}
            card={front}
            preview={preview}
            leaving={leaving?.key === front.key ? leaving.how : null}
            onApprove={(accepted) =>
              leave("approve", async () => {
                const key = front.key;
                if (await answers.approve(front, accepted, () => onUndone(key))) onAnswered(key);
              })
            }
            onDone={() => leave("approve", () => answers.markDone(front))}
            onSkip={
              deck.length > 1 || front.kind === "PROFILE"
                ? () =>
                    leave("skip", () => {
                      onSkip(front.key);
                      // Put away, the card leaves the deck instead of going to its back.
                      if (front.kind !== "PROFILE") setSeen(at % deck.length + 1);
                    })
                : undefined
            }
            onRead={() => leave("approve", () => onRead(front.key))}
          />
        )}
      </div>
    </div>
  );
};

/**
 * What waits for the reader's answer; always shown, "All caught up" when nothing waits. Large is a deck: Approve
 * answers here (held on the server, with Undo), Decline opens the request with its reason field, Skip puts the card at
 * the back for this person.
 */
export const WaitingOnYouWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const { deck, skip, read, answer, undo, loading, error, refetch, runsUnread, refetchRuns } = useDeck();
  const title = t("widgets.waitingOnYou.title");
  const inbox = size === "S" ? undefined : <WidgetLink href={NEEDS_ACTION_INBOX_HREF}>{t("waitingOnYou.inbox")}</WidgetLink>;

  if (loading) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetSkeleton number={size === "S"} rows={size === "S" ? 0 : 2} />
      </WidgetCard>
    );
  }
  if (error) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetError size={size} message={t("card.couldNotLoad", { thing: "requests" })} onRetry={refetch} />
      </WidgetCard>
    );
  }
  if (deck.length === 0 && runsUnread) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetError size={size} message={t("card.couldNotLoad", { thing: "automations" })} onRetry={refetchRuns} />
      </WidgetCard>
    );
  }
  if (deck.length === 0) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetEmpty size={size} scene="all-caught-up" title={t("waitingOnYou.emptyTitle")} line={t("waitingOnYou.emptyLine")} />
      </WidgetCard>
    );
  }

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size}>
        <SmallFooter value={deck.length} word={t("waitingOnYou.requests", { count: deck.length })} aside={<DeckFaces deck={deck} />} />
      </WidgetCard>
    );
  }

  if (size === "M") {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <p className="flex items-baseline gap-2 text-label leading-5 font-normal text-tertiary">
          {t.rich("waitingOnYou.needAnswer", {
            count: deck.length,
            b: (chunks) => <span className="font-semibold text-accent-text">{chunks}</span>,
          })}
        </p>
        <ul className="flex min-w-0 flex-col divide-y divide-divider">
          {deck.slice(0, 3).map((card) => (
            <DeckRow key={card.key} card={card} preview={preview} />
          ))}
        </ul>
        <Button asChild variant="approve" className="mt-auto w-full" tabIndex={preview ? -1 : undefined}>
          <Link href={NEEDS_ACTION_INBOX_HREF}>{t("waitingOnYou.review", { count: deck.length })}</Link>
        </Button>
      </WidgetCard>
    );
  }

  return (
    <WidgetCard title={title} size={size} aside={inbox}>
      <DecisionDeck deck={deck} preview={preview} onSkip={skip} onRead={read} onAnswered={answer} onUndone={undo} />
    </WidgetCard>
  );
};

/** The Small one's faces: who is waiting, up to three. */
const DeckFaces: React.FC<{ deck: DeckCard[] }> = ({ deck }) => {
  const t = useTranslations("home");
  const leave = deck.filter((card): card is Extract<DeckCard, { request: TimeOffRequest }> => card.kind === "TIME_OFF" || card.kind === "CANCELLATION");
  return (
    <span className="flex -space-x-2">
      {leave.slice(0, 3).map((card) => (
        <FaceOf key={card.key} requestId={card.request.id} fallback={t("card.unnamed")} />
      ))}
    </span>
  );
};

const FaceOf: React.FC<{ requestId: string; fallback: string }> = ({ requestId, fallback }) => {
  const context = useDecisionContext(requestId);
  if (!context.data && context.isLoading) return <Skeleton className="size-7 shrink-0 rounded-pill ring-2 ring-card" />;
  return <PersonFace name={context.data?.requesterName ?? fallback} size={28} />;
};

/** A row of the Medium one: face, name, and what they want with its dates. */
const DeckRow: React.FC<{ card: DeckCard; preview?: boolean }> = ({ card, preview }) => {
  const t = useTranslations("home");
  const tTimeOff = useTranslations("timeOff");
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
  const locale = useDisplayLocale();
  const leave = card.kind === "TIME_OFF" || card.kind === "CANCELLATION";
  const context = useDecisionContext(leave ? card.request.id : null);
  const policyName = usePolicyName(context.data);
  const leaveHref = useLeaveRequestHref();
  const name = leave
    ? context.data?.requesterName ?? t("card.unnamed")
    : card.kind === "FAILED_RUN"
      ? card.run.ruleName ?? ""
      : card.kind === "AGREE"
        ? card.agreement.title
        : card.kind === "SIGN"
          ? card.envelope.title
          : card.kind === "HOURS"
            ? t("waitingOnYou.hours.title")
            : card.kind === "PROFILE"
              ? t("waitingOnYou.profile.title")
              : card.kind === "PROFILE_CHANGE"
                ? card.change.person.name ?? card.change.firstName
                : card.task.title;
  // "3 days vacation · 12–14 Nov" — the days, the leave type, then the dates ("today" for a day that is today).
  const type = leave ? typeWord(policyName, locale) : "";
  const line = leave
    ? t("waitingOnYou.rowLine", {
        cancel: card.kind === "CANCELLATION" ? "yes" : "no",
        days: tTimeOff(card.request.unit === "HOURS" ? "amount.hours" : "amount.days", dayAmountArgs(card.request.requestedAmount)),
        hasType: type ? "yes" : "no",
        type,
        dates: hasPart(spanOf(card.request))
          ? spanText(spanOf(card.request), { hideYear: true })
          : card.request.startDate === card.request.endDate
            ? dates.day(card.request.startDate, { lowercase: true, hideYear: true })
            : dates.range(card.request.startDate, card.request.endDate, { hideYear: true }),
      })
    : card.kind === "AGREE"
      ? t("waitingOnYou.kinds.agree")
      : card.kind === "SIGN"
        ? t("waitingOnYou.kinds.sign")
        : card.kind === "HOURS"
          ? t("waitingOnYou.hours.missing", { count: card.hours.days.length })
          : card.kind === "PROFILE"
            ? t("waitingOnYou.profile.fieldsLeft", { count: card.fields.length })
            : card.kind === "PROFILE_CHANGE"
              ? t("waitingOnYou.profileChange.wants", { what: card.change.what })
              : t(`waitingOnYou.kinds.${card.kind === "FAILED_RUN" ? "failedRun" : card.kind === "AUTOMATION" ? "automation" : card.kind === "REVIEW" ? "review" : "task"}`);
  return (
    <li>
      <Link
        href={hrefOf(card, leaveHref)}
        tabIndex={preview ? -1 : undefined}
        className={TWO_LINE_ROW.row}
      >
        {/* While a leave's context loads its asker is unknown: a skeleton, never "Someone". */}
        {leave && !context.data ? (
          <>
            <Skeleton className="size-7 shrink-0 rounded-pill" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5" aria-busy="true">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-40" />
            </span>
          </>
        ) : (
          <>
            <PersonFace name={name} size={28} />
            <span className="min-w-0 flex-1">
              <span className={TWO_LINE_ROW.name}>{name}</span>
              <span className={TWO_LINE_ROW.line}>{line}</span>
            </span>
          </>
        )}
      </Link>
    </li>
  );
};
