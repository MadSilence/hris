"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft02Icon, FileImportIcon, IdCardIcon, SignatureIcon, Task01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { FactChip } from "@/components/ui/FactChip";
import { NamedFace } from "@/components/ui/NamedFace";
import { PersonName } from "@/components/ui/PersonName";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useHint } from "@/components/modules/hints";
import { hubIcon } from "@/components/modules/hub/shared";
import { FinishProfileWindow } from "@/components/modules/organization/modules/profile/components/DetailsRequest";
import { DeclineChangeDialog, useFieldNames } from "@/components/modules/profileChanges";
import { TaskDescription } from "@/components/modules/tasks/components/TaskDescription";
import { AgainstPolicyLine } from "@/components/modules/timeOff/AgainstPolicy";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";
import { leftOf } from "@/components/modules/timeOff/lib/balances";
import { acceptedOf, isAgainstPolicy, useBrokenRuleWords } from "@/components/modules/timeOff/lib/brokenRules";
import { halfOf, hoursOf } from "@/components/modules/timeOff/lib/dayParts";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { isOverdueRequest } from "@/components/modules/timeOff/lib/overdue";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { useChangeLine } from "@/components/modules/waiting/hooks/useChangeLine";
import { useDecisionContext, usePolicyName } from "@/components/modules/waiting/hooks/useDecisionContext";
import { KIND_ICON, finishFields, hrefOf, typeWord } from "@/components/modules/waiting/lib/cards";
import { agreementLineKey, taskCardKind, type DeckCard } from "@/components/modules/waiting/lib/deck";
import { daysBetween, momentDay, useDisplayLocale, useShortDates } from "@/lib/date";
import { isOneTick } from "@/models/lifecycle";
import { dayAmountArgs } from "@/models/timeOff";
import { displayName, givenName } from "@/models/user/personName";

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
        {face && <NamedFace name={face} size={20} />}
        <PersonName id={personId} name={name} linked={false} className="truncate" />
      </span>
    )}
    {line && <span className="truncate text-label font-normal text-tertiary">{line}</span>}
  </span>
);

/** One card of the deck, its front face: the kind, who and what, the main line, the facts, and the actions. */
export const DecisionCard: React.FC<{
  card: DeckCard;
  /** `nod`: approved, and still here while its ring nods. */
  leaving: "nod" | "approve" | "skip" | null;
  preview?: boolean;
  /** What the button's "Approve anyway" agreed to; nothing where it said "Approve". */
  onApprove: (accepted: ReturnType<typeof acceptedOf>) => void;
  /** Absent for the only card: there is nothing to skip to. */
  onSkip?: () => void;
  onDone: () => void;
}> = ({ card, leaving, preview, onApprove, onSkip, onDone }) => {
  const t = useTranslations("home");
  const tTimeOff = useTranslations("timeOff");
  const tLeave = useTranslations("leave");
  const router = useRouter();
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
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

  const approving = leaving === "nod" || leaving === "approve";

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
          <NamedFace name={peerName} avatarUrl={peer.avatarUrl} size={20} />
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
          loading={approving}
            data-pressed={leaving === "nod" || undefined}
          onClick={() => onApprove(acceptedOf(context.data))}
        >
          {approving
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
        <Button type="button" variant="secondary" size="sm" tabIndex={tab} onClick={() => router.push(hrefOf(card, leaveHref))}>
          {t("waitingOnYou.decline")}
        </Button>
        <Button type="button" variant="approve" size="sm" tabIndex={tab} loading={approving}
            data-pressed={leaving === "nod" || undefined} onClick={() => onApprove(acceptedOf(null))}>
          {approving ? t("waitingOnYou.approving") : t("waitingOnYou.approve")}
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
    const kind = taskCardKind(task);
    const signTask = kind === "SIGN";
    if (signTask) {
      tile = SignatureIcon;
      const sender = task.requestedBy?.name ?? "";
      header = <CardHeader name={task.title} line={t("waitingOnYou.toSignFrom", { hasSender: sender ? "yes" : "no", sender })} />;
    }
    // A doctor's note: which time off it is for, and why it is asked for.
    const note = kind === "DOCUMENT" ? task.timeOff : null;
    if (note) {
      tile = FileImportIcon;
      header = <CardHeader name={task.title} line={t("waitingOnYou.noteFor", { policy: note.policyName })} />;
    }
    // A form sent to the reader: "Fill in a form" over its name, the due day in the warning colour, Open to answer it.
    const formTask = kind === "FORM" && Boolean(task.formRecipientId);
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
    const details = kind === "DETAILS";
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
      card.kind === "TASK" && !details && isOneTick(task) ? (
        <Button glyph="complete" type="button" size="sm" tabIndex={tab} onClick={onDone}>
          {t("waitingOnYou.markDone")}
        </Button>
      ) : (
        <Button asChild size="sm" tabIndex={tab}>
          {formTask ? (
            <Link href={hrefOf(card, leaveHref)}>{answered > 0 ? t("waitingOnYou.continue") : t("waitingOnYou.open")}</Link>
          ) : details ? (
            <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.fillIn")}</Link>
          ) : signTask && !task.envelopeId ? (
            // Nothing was sent to sign yet: the task only opens.
            <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.open")}</Link>
          ) : signTask ? (
            <Link href={hrefOf(card, leaveHref)}>
              <Icon icon={SignatureIcon} size="sm" />
              {t("waitingOnYou.sign")}
            </Link>
          ) : kind === "DOCUMENT" ? (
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
        <Button type="button" variant="approve" size="sm" tabIndex={tab} loading={approving}
            data-pressed={leaving === "nod" || undefined} onClick={() => onApprove(acceptedOf(null))}>
          {approving ? t("waitingOnYou.approving") : t("waitingOnYou.approve")}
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
  } else if (card.kind === "UNDELIVERED") {
    const { sending } = card;
    header = <CardHeader name={sending.title} line={t("waitingOnYou.undelivered.sent", { reached: sending.total - sending.skipped, total: sending.total })} />;
    when = dates.ago(sending.sentAt);
    main = t("waitingOnYou.undelivered.title", { count: sending.skipped });
    actions = (
      <Button asChild size="sm" tabIndex={tab}>
        <Link href={hrefOf(card, leaveHref)}>{t("waitingOnYou.undelivered.seeWho")}</Link>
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
  }

  const href = hrefOf(card, leaveHref);
  return (
    <article
      data-deck-leaving={leaving && leaving !== "nod" ? leaving : undefined}
      className="relative flex h-full flex-col gap-1 rounded-panel bg-card px-5 py-[18px] shadow-deck"
    >
      <Link href={href} tabIndex={tab} className="flex min-w-0 items-center gap-2.5">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent-text"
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
