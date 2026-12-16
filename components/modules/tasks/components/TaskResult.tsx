"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { File01Icon, LinkSquare02Icon, SentIcon, SignatureIcon, Task01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { formatBytes } from "@/lib/formatBytes";
import { useEnvelopesForPerson } from "@/components/modules/signing/hooks/useSigning";
import { remindSigningAction } from "@/components/modules/signing/actions/senderActions";
import { AttributeValue } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { isBlank, useAnswerText } from "@/components/modules/forms/answers";
import { requiresFile, type Task, type TaskResult as Produced } from "@/models/lifecycle";
import { useTaskResult } from "../hooks/useTasksQueries";
import { useTaskDates } from "../lib/taskDates";
import { firstNameOf } from "./TaskPieces";

/** How many answers the window quotes before "See all answers". */
const ANSWERS_SHOWN = 2;

/** What a task produced is read only once it is done: before that there is nothing to show. */
const readsResult = (task: Task) =>
  task.status === "DONE" &&
  (task.kind === "DOCUMENT" || task.kind === "FILL_FIELDS" || task.kind === "QUESTIONNAIRE" || (task.kind === "TODO" && requiresFile(task)));

type Pill = { tone: "done" | "waiting" | "neutral"; text: string };

/** The state beside the date once there is one to say: done, answered, agreed, canceled, or whom a signing waits for. */
export const useResultPill = () => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  return (task: Task): Pill | null => {
    if (task.status === "DONE") {
      const date = task.completedAt ? dates.due(task.completedAt.slice(0, 10)) : "";
      const key = task.kind === "QUESTIONNAIRE" ? "window.answeredOn" : task.kind === "ACKNOWLEDGE" ? "window.agreedOn" : "window.doneOn";
      return { tone: "done", text: date ? t(key, { date }) : t("completed.done") };
    }
    if (task.status === "CANCELLED") return { tone: "neutral", text: t("window.canceled") };
    if (task.kind === "SIGN" && task.status === "OPEN" && task.assignee) {
      return { tone: "waiting", text: t("window.waitingFor", { name: firstNameOf(task.assignee) }) };
    }
    return null;
  };
};

/** A bordered card for what a task is about: a document, a form, a page. */
const ResultCard: React.FC<{
  icon: IconSvgElement;
  title: React.ReactNode;
  line?: React.ReactNode;
  href?: string;
  openLabel?: string;
  children?: React.ReactNode;
}> = ({ icon, title, line, href, openLabel, children }) => (
  <div className="mt-6 rounded-card border border-divider px-4 py-3.5">
    <div className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-mist text-secondary">
        <Icon icon={icon} size="sm" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body font-semibold text-primary">{title}</span>
        {line && <span className="truncate text-hint text-tertiary">{line}</span>}
      </span>
      {href && (
        <Link href={href} aria-label={openLabel} className="grid size-8 place-items-center rounded-control text-secondary hover:bg-mist hover:text-primary">
          <Icon icon={LinkSquare02Icon} size="sm" />
        </Link>
      )}
    </div>
    {children}
  </div>
);

/**
 * What a typed task asks for or produced, read from the task: the document out for signature, where an upload goes,
 * the fields saved to the profile, the form and its answers.
 */
export const TaskResult: React.FC<{ task: Task; viewerOwns: boolean }> = ({ task, viewerOwns }) => {
  const t = useTranslations("tasks");
  const dates = useTaskDates();
  const answerText = useAnswerText();
  const subject = task.subject;
  const signing = useEnvelopesForPerson(task.kind === "SIGN" && task.envelopeId && !viewerOwns ? subject.id : null);
  const produced: Produced | undefined = useTaskResult(task.id, readsResult(task)).data;

  if (task.kind === "SIGN" && task.envelopeId && !viewerOwns) {
    const envelope = signing.data?.find((e) => e.id === task.envelopeId);
    return (
      <ResultCard
        icon={SignatureIcon}
        title={envelope?.title ?? task.title}
        line={envelope ? t("window.sentOn", { date: dates.due(envelope.sentAt.slice(0, 10)) }) : null}
        href={`/organization/people/${subject.id}/documents`}
        openLabel={t("window.openDocument")}
      />
    );
  }
  if ((task.kind === "DOCUMENT" || task.kind === "TODO") && (task.category || produced?.file)) {
    const file = produced?.file;
    return (
      <>
        {task.category && (
          <dl className="mt-6 grid grid-cols-[132px_minmax(0,1fr)] items-center">
            <dt className="text-body text-tertiary">{t("facts.goesTo")}</dt>
            <dd className="flex items-center gap-2 text-task-body text-primary">
              <Icon icon={File01Icon} size="sm" className="text-tertiary" />
              {t("window.documentsPath", { category: task.category.name ?? "" })}
            </dd>
          </dl>
        )}
        {file && (
          <ResultCard
            icon={File01Icon}
            title={file.name}
            line={
              file.uploadedAt
                ? t("window.uploadedLine", { size: formatBytes(file.sizeBytes), date: dates.due(file.uploadedAt) })
                : formatBytes(file.sizeBytes)
            }
            href={`/organization/people/${subject.id}/documents`}
            openLabel={t("window.openFile")}
          />
        )}
      </>
    );
  }
  if (task.kind === "FILL_FIELDS" && task.status === "DONE" && (task.fields ?? []).length > 0) {
    const values = new Map((produced?.fields ?? []).map((each) => [each.id, each.value]));
    return (
      <div className="mt-6 flex flex-col gap-2">
        <ul className="flex flex-col divide-y divide-divider rounded-card border border-divider px-4">
          {(task.fields ?? []).map((field) => (
            <li key={field.id} className="flex items-center justify-between gap-3 py-2.5 text-body">
              <span className="shrink-0 text-secondary">{field.name}</span>
              {values.has(field.id) && field.type ? (
                <span className="min-w-0 text-right text-primary">
                  <AttributeValue value={values.get(field.id)} type={field.type} label={field.name ?? ""} />
                </span>
              ) : (
                field.filled && <Icon icon={Tick02Icon} size="sm" className="text-status-approved-icon" />
              )}
            </li>
          ))}
        </ul>
        <p className="text-hint text-tertiary">{t("window.savedTo", { name: firstNameOf(subject) })}</p>
      </div>
    );
  }
  if (task.kind === "QUESTIONNAIRE" && !viewerOwns) {
    const quoted = (produced?.answers?.answers ?? []).filter((each) => !isBlank(each.value)).slice(0, ANSWERS_SHOWN);
    return (
      <ResultCard
        icon={Task01Icon}
        title={task.title}
        line={task.formQuestionCount ? t("window.questions", { count: task.formQuestionCount }) : null}
      >
        {quoted.length > 0 && (
          <ul className="mt-3 flex flex-col divide-y divide-divider">
            {quoted.map((each) => (
              <li key={each.questionId} className="flex flex-col gap-0.5 py-2.5">
                <span className="text-label text-secondary">{each.label}</span>
                <span className="text-body text-primary">{answerText(each.value)}</span>
              </li>
            ))}
          </ul>
        )}
        {task.status === "DONE" && (
          <Link href={`/organization/people/${subject.id}/forms`} className="mt-3 inline-block text-label font-medium text-accent-text hover:underline">
            {t("window.seeAllAnswers")}
          </Link>
        )}
      </ResultCard>
    );
  }
  return null;
};

/** "Send a reminder" on a signing that waits for somebody else. */
export const SendReminderButton: React.FC<{ envelopeId: string }> = ({ envelopeId }) => {
  const t = useTranslations("tasks");
  const [busy, setBusy] = React.useState(false);
  return (
    <Button
      type="button"
      variant="secondary"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const res = await remindSigningAction(envelopeId);
          if (res.status !== ActionStatus.SUCCESS) showActionError(res);
          else showSuccess(t("toast.reminded"));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Icon icon={SentIcon} size="sm" />
      {t("window.sendReminder")}
    </Button>
  );
};
