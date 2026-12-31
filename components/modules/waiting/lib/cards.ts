import { Calendar03Icon, Clock01Icon, FileTextIcon, FlashIcon, IdCardIcon, SignatureIcon, StarIcon, TaskDone01Icon, UserEdit01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { taskWindowHref } from "@/components/modules/tasks/lib/taskLink";
import type { Task } from "@/models/lifecycle";
import { fillInDetailsHref, type AskedDetail } from "@/models/profileChanges";
import { taskCardKind, type DeckCard } from "./deck";
import { inSentence } from "@/lib/inSentence";

export const KIND_ICON: Record<DeckCard["kind"], IconSvgElement> = {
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
  UNDELIVERED: SignatureIcon,
};

const reviewHref = (task: Task) => (task.kind === "REVIEW" ? `/reviews/write/by-task/${task.id}` : `/reviews/steps/by-task/${task.id}`);

/** Where a task is done: its form, its document to sign, the tab a file is uploaded on — else its own window. */
export const taskHref = (task: Task): string => {
  switch (taskCardKind(task)) {
    case "REVIEW":
      return reviewHref(task);
    case "DETAILS":
      return fillInDetailsHref(task.subject.id);
    case "FORM":
      return task.formRecipientId ? `/forms/answer/${task.formRecipientId}` : taskWindowHref(task.id);
    case "SIGN":
      return task.envelopeId ? `/documents/sign/${task.envelopeId}` : taskWindowHref(task.id);
    case "DOCUMENT":
      // Asked for outside a process, a document is uploaded on the tab of the person it is about, whoever uploads it.
      return task.processId === null
        ? `/organization/people/${task.subject.id}/documents?request=${task.id}`
        : taskWindowHref(task.id);
    case "AUTOMATION":
    case "PLAIN":
      return taskWindowHref(task.id);
  }
};

/** Where a card opens: its request (in full over the page), its task, its page. */
export const hrefOf = (card: DeckCard, leaveHref: (requestId: string) => string): string => {
  switch (card.kind) {
    case "TIME_OFF":
    case "CANCELLATION":
      return leaveHref(card.request.id);
    case "TASK":
    case "REVIEW":
    case "AUTOMATION":
      return taskHref(card.task);
    case "AGREE":
      return `/hub/handbook/${card.agreement.pageId}`;
    case "SIGN":
      return `/documents/sign/${card.envelope.id}`;
    case "UNDELIVERED":
      return `/documents/sendings/${card.sending.sendingId}?left-out=1`;
    case "HOURS":
      return `/organization/people/${card.userId}/attendance?${new URLSearchParams({ day: card.hours.days[0], log: "1" }).toString()}`;
    case "PROFILE":
      return `/organization/people/${card.userId}/personal`;
    case "PROFILE_CHANGE":
      return `/organization/people/${card.change.person.id}/personal`;
  }
};

/** A leave type's name inside a sentence: "vacation", "parental leave", "PTO". */
export const typeWord = (name: string | null | undefined, locale: string | undefined) => (name ? inSentence(name, locale) : "");

/** The emergency contacts are one detail to give here, whatever the profile's section holds. */
export const finishFields = (fields: AskedDetail[], emergencyContact: string): AskedDetail[] =>
  fields.map((field) => (field.sectionKey === "EMERGENCY" ? { ...field, label: emergencyContact, sectionLabel: emergencyContact } : field));
