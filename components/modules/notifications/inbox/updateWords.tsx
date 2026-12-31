import * as React from "react";
import {
  AlertCircleIcon,
  Alert02Icon,
  BookOpen01Icon,
  Calendar03Icon,
  ClipboardIcon,
  Clock01Icon,
  FileTextIcon,
  FlashIcon,
  Megaphone01Icon,
  Notification01Icon,
  ShieldCheckIcon,
  SignatureIcon,
  StarIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { Notification } from "@/models/notifications";
import {
  dates,
  dayArgs,
  has,
  holidayDays,
  presentNotification,
  sentenceDate,
  type NotificationsTranslator,
} from "@/components/modules/notifications/components/notificationPresenter";
import { destinationOf, str } from "@/components/modules/notifications/components/notificationDestinations";
import { withoutTestMark } from "./waitingItems";
import { inSentence } from "@/lib/inSentence";

export type UpdateWords = { icon: IconSvgElement; title: React.ReactNode; detail: string; href: string | null };

const Name = (chunks: React.ReactNode) => <b className="font-medium text-primary">{chunks}</b>;

/** What an update is about, by the start of its type: one quiet tile per subject, whatever happened to it. */
const ICONS: [prefix: string, icon: IconSvgElement][] = [
  ["TIMEOFF_", Calendar03Icon],
  ["PUBLIC_HOLIDAY", Calendar03Icon],
  ["DOCUMENT_SIGN", SignatureIcon],
  ["DOCUMENT_", FileTextIcon],
  ["SHARED_", FileTextIcon],
  ["HUB_POST", Megaphone01Icon],
  ["HUB_", BookOpen01Icon],
  ["REVIEW_", StarIcon],
  ["TEAM_", UserGroupIcon],
  ["ORG_UNIT", UserGroupIcon],
  ["MANAGER_", UserIcon],
  ["POSITION_", UserIcon],
  ["PROFILE_", UserIcon],
  ["ROLE_", ShieldCheckIcon],
  ["AUTOMATION_", FlashIcon],
  ["ATTENDANCE_", Clock01Icon],
  ["LIFECYCLE_", ClipboardIcon],
  ["TASK", ClipboardIcon],
  ["PERSON_NOTE_TASK", ClipboardIcon],
  ["HOME_ADDRESS", ClipboardIcon],
  ["FORM_", ClipboardIcon],
  ["HELD_ACTION", Alert02Icon],
  ["INVITATION", AlertCircleIcon],
];

const iconOf = (type: string): IconSvgElement => ICONS.find(([prefix]) => type.startsWith(prefix))?.[1] ?? Notification01Icon;

/** Who did what, with the name first, for the lines that have one; null where the presenter's own title says it. */
const sentence = (n: Notification, t: NotificationsTranslator, language: string | undefined): Pick<UpdateWords, "title" | "detail"> | null => {
  const p = n.params ?? {};
  const b = Name;
  const span = () => dates(p, t, language).replace(" – ", " → ");
  const actor = str(p.actorName);
  const from = { hasActor: has(p.actorName), actor } as const;
  switch (n.type) {
    case "TIMEOFF_REQUEST_APPROVED":
      return actor ? { title: t.rich("updates.approvedTimeOff", { name: actor, b }), detail: span() } : null;
    case "TIMEOFF_REQUEST_REJECTED":
      return actor ? { title: t.rich("updates.declinedTimeOff", { name: actor, b }), detail: [span(), str(p.comment).trim()].filter(Boolean).join(" · ") } : null;
    case "TIMEOFF_REQUEST_CANCELLED":
      return str(p.requesterName) ? { title: t.rich("updates.canceledRequest", { name: str(p.requesterName), b }), detail: span() } : null;
    case "TIMEOFF_APPROVAL_REQUESTED": {
      if (!str(p.requesterName)) return null;
      const amount = dayArgs(p, str(p.amount), language);
      return {
        title: t.rich("updates.wantedTimeOff", { name: str(p.requesterName), b, hasType: has(p.policyName), type: inSentence(str(p.policyName), language), ...amount }),
        detail: span(),
      };
    }
    case "TIMEOFF_CANCELLATION_REQUESTED":
      return str(p.requesterName) ? { title: t.rich("updates.wantedToCancel", { name: str(p.requesterName), b }), detail: span() } : null;
    case "TIMEOFF_CARRYOVER_EXPIRING": {
      const amount = dayArgs(p, str(p.amount), language);
      return {
        title: t.rich("updates.daysExpire", { b, hasPolicy: has(p.policyName), policy: str(p.policyName), ...amount }),
        detail: str(p.expiresOn) ? t("updates.useBy", { count: amount.count, date: sentenceDate(p.expiresOn, language) }) : "",
      };
    }
    case "PUBLIC_HOLIDAYS_CHANGED":
      return { title: t.rich("updates.holidays", { country: str(p.country), b }), detail: t("updates.holidayDays", holidayDays(p)) };
    case "HUB_POST_PUBLISHED":
      return str(p.authorName) ? { title: t.rich("updates.post", { name: str(p.authorName), b }), detail: str(p.postTitle) } : null;
    case "HUB_AGREEMENT_REQUESTED":
    case "HUB_AGREEMENT_DUE_SOON":
    case "HUB_AGREEMENT_REMINDED":
      return str(p.pageTitle) ? { title: t.rich("updates.pageUpdated", { page: str(p.pageTitle), b }), detail: "" } : null;
    case "REVIEW_SELF_SUBMITTED":
      return str(p.subjectName) ? { title: t.rich("updates.selfReview", { name: str(p.subjectName), b }), detail: str(p.cycleName) } : null;
    case "REVIEW_SHARED":
      return { title: t.rich("updates.reviewShared", { ...from, b }), detail: str(p.cycleName) };
    case "TEAM_MEMBER_JOINING":
    case "TEAM_MEMBER_LEAVING": {
      if (!str(p.personName)) return null;
      const joining = n.type === "TEAM_MEMBER_JOINING";
      return {
        title: t.rich(joining ? "updates.joins" : "updates.leaves", { name: str(p.personName), b }),
        detail: str(p.date) ? t(joining ? "updates.firstDay" : "updates.lastDay", { date: sentenceDate(p.date, language) }) : "",
      };
    }
    case "MANAGER_CHANGED":
      return str(p.managerName) ? { title: t.rich("updates.manager", { name: str(p.managerName), b }), detail: "" } : null;
    case "DOCUMENT_ADDED_TO_FILE":
      return actor ? { title: t.rich("updates.documentAdded", { name: actor, b }), detail: str(p.fileName) } : null;
    case "DOCUMENT_SIGNATURE_REQUESTED":
      return { title: t.rich("updates.sentToSign", { ...from, b }), detail: str(p.title) };
    case "DOCUMENT_SIGNATURE_COMPLETED": {
      const count = Number(p.signerCount) || 0;
      return { title: t.rich("updates.everyoneSigned", { title: str(p.title), b }), detail: count > 0 ? t("updates.signatures", { count }) : "" };
    }
    case "DOCUMENT_REQUESTED":
      return actor ? { title: t.rich("updates.askedDocument", { name: actor, b }), detail: str(p.title) } : null;
    case "FORM_SENT":
    case "FORM_REMINDED":
      return str(p.formName) ? { title: t.rich("updates.sentForm", { form: str(p.formName), b }), detail: "" } : null;
    case "AUTOMATION_RULE_PAUSED":
      return str(p.ruleName)
        ? { title: t.rich("updates.flowPaused", { flow: str(p.ruleName), b }), detail: t("updates.pausedWhy", { reason: str(p.reason) || "other" }) }
        : null;
    case "AUTOMATION_APPROVAL_REMINDER":
      return str(p.taskTitle) ? { title: t.rich("updates.approvalNeeded", { task: str(p.taskTitle), b }), detail: str(p.personName) } : null;
    case "TASK_ASSIGNED":
    case "AUTOMATION_TASK_ASSIGNED":
    case "PERSON_NOTE_TASK_ASSIGNED":
      return str(p.taskTitle)
        ? { title: t.rich("updates.taskNamed", { task: str(p.taskTitle), hasPerson: has(p.personName), person: str(p.personName), b }), detail: "" }
        : null;
    case "PROFILE_CHANGE_ANSWERED":
      return str(p.personName)
        ? { title: t.rich("updates.profileChange", { name: str(p.personName), b }), detail: Array.isArray(p.fields) ? p.fields.map(String).join(", ") : "" }
        : null;
    case "PROFILE_FINISHED":
      return { title: t.rich("updates.profileFinished", { b }), detail: "" };
    default:
      return null;
  }
};

/** One update as its line: the tile, the sentence, what it adds and where it leads. */
export const updateWords = (n: Notification, t: NotificationsTranslator, language?: string): UpdateWords => {
  const { title, message } = presentNotification(n, t, language);
  const test = isTestLine(n);
  const said = sentence(n, t, language);
  return {
    icon: iconOf(n.type),
    href: destinationOf(n),
    title: said?.title ?? Name(withoutTestMark(title, test)),
    // A message can have lines and ends as a sentence; here it is one line, without its full stop.
    detail: withoutTestMark((said?.detail ?? message).trim().replace(/\s*\n\s*/g, " · ").replace(/\.$/, ""), test),
  };
};

export const isTestLine = (n: Notification): boolean => Boolean(n.params?.testItemId);
