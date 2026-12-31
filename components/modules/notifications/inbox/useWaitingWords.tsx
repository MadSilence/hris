"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ClipboardIcon, FileImportIcon, FileTextIcon, IdCardIcon, SignatureIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { hubIcon } from "@/components/modules/hub/shared";
import { agreementLineKey } from "@/components/modules/home/widgets/waitingOnYouDeck";
import { KIND_ICON, finishFields, useChangeLine } from "@/components/modules/home/widgets/WaitingOnYouWidget";
import { TICKABLE_KINDS } from "@/components/modules/home/widgets/MyTasksWidget";
import { useFieldNames } from "@/components/modules/profileChanges";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { momentDay, useDisplayLocale, useShortDates } from "@/lib/date";
import { dayAmountArgs } from "@/models/timeOff";
import type { Task } from "@/models/lifecycle";
import { withoutTestMark, type WaitingItem } from "./waitingItems";

type Face = { name: string; avatarUrl?: string | null };
type Verb = "sign" | "agree" | "write" | "by" | "due";

/** What a row offers: a decision, a tick in place, the window of the reader's own missing details, or the way to do it. */
export type RowAction =
  | { kind: "decide"; against: boolean }
  | { kind: "tick" }
  | { kind: "finish"; label: string }
  | { kind: "go"; label: string };

export type WaitingWords = {
  face: Face | null;
  icon: IconSvgElement;
  title: React.ReactNode;
  detail: React.ReactNode;
  action: RowAction;
};

const Bold = (chunks: React.ReactNode) => <b className="font-semibold">{chunks}</b>;

const joined = (...parts: React.ReactNode[]) => {
  const said = parts.filter((part) => part !== null && part !== undefined && part !== "");
  return said.map((part, i) => <React.Fragment key={i}>{i > 0 && " · "}{part}</React.Fragment>);
};

/** What one row of the panel says and offers. */
export const useWaitingWords = () => {
  const t = useTranslations("notifications");
  const tHome = useTranslations("home");
  const tTimeOff = useTranslations("timeOff");
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
  const changeLine = useChangeLine();
  const { list } = useFieldNames();
  const { userId } = useCurrentUser();
  const today = useCompanyToday();

  const day = (iso: string) => dates.date(iso, { weekday: true, hideYear: true });

  /** What it is about, then its day; a day that has come goes first and in colour. */
  const withDay = (about: React.ReactNode, on: string | null | undefined, verb: Verb) => {
    if (!on) return joined(about);
    if (on < today) return joined(<span className="text-danger-text">{t("waiting.wasDue", { date: day(on) })}</span>, about);
    if (on === today) return joined(<span className="text-status-pending-text">{t("waiting.dueToday", { verb })}</span>, about);
    return about ? joined(about, t("waiting.dueInside", { verb, date: day(on) })) : t("waiting.due", { verb, date: day(on) });
  };

  const taskWords = (task: Task, test: boolean): WaitingWords => {
    const title = withoutTestMark(task.title, test);
    const sender = task.requestedBy?.name ?? "";
    const from = { hasSender: sender ? "yes" : "no", sender } as const;
    const face = sender ? { name: sender, avatarUrl: task.requestedBy?.avatarUrl } : null;
    const go = (label: string): RowAction => ({ kind: "go", label });
    const own = Boolean(userId) && task.subject?.id === userId;
    const subject = task.subject?.name ?? "";

    if (task.source === "DETAILS") {
      return { face, icon: IdCardIcon, title: t.rich("waiting.details", { ...from, b: Bold }), detail: withDay(task.description, task.dueDate, "by"), action: go(t("waiting.fillIn")) };
    }
    if (task.kind === "QUESTIONNAIRE" && task.formRecipientId) {
      const answered = task.formAnsweredCount ?? 0;
      const progress = answered > 0 ? t("waiting.answered", { answered, total: task.formQuestionCount ?? answered }) : "";
      return {
        face, icon: ClipboardIcon,
        title: t.rich("waiting.form", { ...from, b: Bold }),
        detail: withDay(progress ? joined(title, progress) : title, task.dueDate, "by"),
        action: go(answered > 0 ? t("waiting.continue") : t("waiting.fillIn")),
      };
    }
    if (task.kind === "SIGN" && task.envelopeId) {
      return { face, icon: SignatureIcon, title: t.rich("waiting.signDocument", { ...from, b: Bold }), detail: withDay(title, task.dueDate, "sign"), action: go(t("waiting.sign")) };
    }
    if (task.kind === "DOCUMENT") {
      const about = task.timeOff ? joined(title, t("waiting.documentFor", { policy: task.timeOff.policyName })) : title;
      return { face, icon: FileImportIcon, title: t.rich("waiting.document", { ...from, b: Bold }), detail: withDay(about, task.dueDate, "by"), action: go(t("waiting.upload")) };
    }
    if (task.kind === "APPROVE_PEERS") {
      return {
        face: subject ? { name: subject, avatarUrl: task.subject.avatarUrl } : null, icon: KIND_ICON.REVIEW,
        title: t.rich("waiting.peers", { name: subject, b: Bold }), detail: withDay(task.description?.trim(), task.dueDate, "due"), action: go(t("waiting.review")),
      };
    }
    if (task.kind === "REVIEW" || task.kind === "NOMINATE_PEERS" || task.kind === "APPROVE_REVIEW") {
      return {
        face: !own && subject ? { name: subject, avatarUrl: task.subject.avatarUrl } : null, icon: KIND_ICON.REVIEW,
        title: Bold(title), detail: withDay(task.description?.trim(), task.dueDate, task.kind === "REVIEW" ? "write" : "due"),
        action: go(task.kind === "REVIEW" ? t("waiting.writeReview") : t("waiting.review")),
      };
    }
    const process = task.processType === "ONBOARDING" ? "nboarding" : task.processType === "OFFBOARDING" ? "ffboarding" : null;
    const about = process ? (own ? `ownO${process}` : subject ? `o${process}` : "none") : !own && subject ? "person" : "none";
    return {
      face: null, icon: ClipboardIcon,
      title: t.rich("waiting.task", { task: title, about, person: subject, b: Bold }),
      detail: task.dueDate ? withDay(null, task.dueDate, "due") : t("waiting.noDueDate"),
      action: TICKABLE_KINDS.has(task.kind) ? { kind: "tick" } : go(t("waiting.open")),
    };
  };

  return ({ card, request, flow, test }: WaitingItem): WaitingWords => {
    switch (card.kind) {
      case "TIME_OFF":
      case "CANCELLATION": {
        const asked = card.request;
        const name = request?.person?.name ?? tHome("card.unnamed");
        const type = request?.policyName?.toLocaleLowerCase(locale) ?? "";
        const against = card.kind === "TIME_OFF" && request?.againstPolicy === true;
        return {
          face: { name, avatarUrl: request?.person?.avatarUrl },
          icon: KIND_ICON[card.kind],
          title: t.rich(card.kind === "TIME_OFF" ? "waiting.timeOff" : "waiting.cancellation", {
            name, hasType: type ? "yes" : "no", type, b: Bold,
            amount: tTimeOff(asked.unit === "HOURS" ? "amount.hours" : "amount.days", dayAmountArgs(asked.requestedAmount)),
          }),
          detail: joined(
            spanText(spanOf(asked), { weekday: true, hideYear: true }).replace(" – ", " → "),
            asked.awaitingOnBehalfOfName ? t("waiting.youDecideFor", { name: asked.awaitingOnBehalfOfName }) : null,
            against ? <span className="text-danger-text">{t("waiting.against")}</span> : null,
          ),
          action: { kind: "decide", against },
        };
      }
      case "AUTOMATION":
        return {
          face: null, icon: KIND_ICON.AUTOMATION,
          title: t.rich("waiting.automation", { task: withoutTestMark(card.task.title, test), b: Bold }),
          detail: joined(flow ? t("waiting.flow", { flow }) : null, flow ? null : card.task.subject?.name),
          action: { kind: "decide", against: false },
        };
      case "PROFILE_CHANGE": {
        const name = card.change.person.name ?? card.change.firstName;
        return {
          face: { name, avatarUrl: card.change.person.avatarUrl }, icon: KIND_ICON.PROFILE_CHANGE,
          title: t.rich("waiting.profileChange", { name, what: card.change.what, b: Bold }),
          detail: changeLine(card.change), action: { kind: "decide", against: false },
        };
      }
      case "TASK":
      case "REVIEW":
        return taskWords(card.task, test);
      case "AGREE":
        return {
          face: null, icon: card.agreement.icon ? hubIcon(card.agreement.icon) : FileTextIcon,
          title: t.rich("waiting.agree", { page: card.agreement.title, updated: agreementLineKey(card.agreement) ? "yes" : "no", b: Bold }),
          detail: withDay(null, card.agreement.dueOn, "agree"), action: { kind: "go", label: t("waiting.readAndAgree") },
        };
      case "SIGN": {
        const sender = card.envelope.sentByName ?? "";
        return {
          face: sender ? { name: sender, avatarUrl: card.envelope.sentByAvatarUrl } : null, icon: SignatureIcon,
          title: t.rich("waiting.signDocument", { hasSender: sender ? "yes" : "no", sender, b: Bold }),
          detail: withDay(withoutTestMark(card.envelope.title, test), card.envelope.expiresAt ? momentDay(card.envelope.expiresAt) : null, "sign"),
          action: { kind: "go", label: t("waiting.sign") },
        };
      }
      case "HOURS":
        return {
          face: null, icon: KIND_ICON.HOURS,
          title: t.rich("waiting.hours", { count: card.hours.days.length, b: Bold }),
          detail: joined(...card.hours.days.map(day)), action: { kind: "go", label: t("waiting.logHours") },
        };
      case "UNDELIVERED":
        return {
          face: null, icon: KIND_ICON.UNDELIVERED,
          title: t.rich("waiting.undelivered", { count: card.sending.skipped, document: card.sending.title, b: Bold }),
          detail: t("waiting.sentTo", { reached: card.sending.total - card.sending.skipped, total: card.sending.total }),
          action: { kind: "go", label: t("waiting.seeWho") },
        };
      case "PROFILE":
        return {
          face: null, icon: KIND_ICON.PROFILE,
          title: t.rich("waiting.profile", { b: Bold }),
          detail: list(finishFields(card.fields, tHome("waitingOnYou.profile.emergencyContact"))),
          action: { kind: "finish", label: t("waiting.fillIn") },
        };
    }
  };
};
