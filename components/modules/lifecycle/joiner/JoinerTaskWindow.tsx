"use client";

import { reasonOf } from "@/lib/errors/errorMessages";
import * as React from "react";
import { useTranslations } from "next-intl";
import { FileVerifiedIcon, UploadIcon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { TaskFieldInput } from "@/components/modules/lifecycle/tasks/TaskFieldInput";
import { TaskMaterials } from "@/components/modules/lifecycle/tasks/TaskMaterials";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { HandbookPageView, JoinerTask, Material } from "@/models/lifecycle";
import { PillButton } from "./JoinerShell";
import { handbookMaterial, needsUpload } from "./joinerTasks";
import type { JoinerLinkSource } from "./joinerSource";

/**
 * What the joiner can do from a window. Each answers with an error to show, or null once the page has moved on.
 * Absent in HR's preview: the window shows the task as the joiner sees it, and nothing in it acts.
 */
export type JoinerActs = {
  complete: (taskId: string) => Promise<string | null>;
  fields: (taskId: string, values: Record<string, unknown>) => Promise<string | null>;
  upload: (taskId: string, file: File) => Promise<string | null>;
  signHref: (taskId: string) => string;
  formHref: (taskId: string) => string;
};

/** A task in its own window: due, title, description, what it needs, one action at the bottom right. */
export const JoinerTaskWindow: React.FC<{
  task: JoinerTask | null;
  companyName: string | null;
  acts: JoinerActs | null;
  source: JoinerLinkSource;
  onClose: () => void;
  onOpenFile: (material: Material) => void;
  onRead: (task: JoinerTask, page: HandbookPageView) => void;
}> = ({ task, companyName, acts, source, onClose, onOpenFile, onRead }) => {
  const dates = useShortDates();
  const t = useTranslations("joiner");
  return (
    <Dialog open={task !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {task && (
        <DialogContent frame="simple" className="sm:max-w-[560px]">
          <div className="flex flex-col gap-1 pr-8">
            {task.dueDate && <span className="text-body text-tertiary">{t("page.by", { date: dates.date(task.dueDate, { weekday: true }) })}</span>}
            <DialogTitle className="font-heading">{task.title}</DialogTitle>
            {task.description ? (
              <DialogDescription className="mt-1 text-task-body whitespace-pre-wrap text-secondary">{task.description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">{task.title}</DialogDescription>
            )}
          </div>
          <TaskMaterials materials={(task.materials ?? []).filter((m) => m.type !== "PAGE")} onOpenFile={onOpenFile} />
          <WindowBody task={task} companyName={companyName} acts={acts} source={source} onRead={onRead} />
        </DialogContent>
      )}
    </Dialog>
  );
};

const WindowBody: React.FC<{
  task: JoinerTask;
  companyName: string | null;
  acts: JoinerActs | null;
  source: JoinerLinkSource;
  onRead: (task: JoinerTask, page: HandbookPageView) => void;
}> = ({ task, companyName, acts, source, onRead }) => {
  const t = useTranslations("joiner");
  const [error, setError] = React.useState<string | null>(null);
  const busy = React.useRef(false);
  // A second press while the first is on its way does nothing: buttons are never disabled.
  const once = async (act: () => Promise<string | null>) => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    try {
      setError(await act());
    } finally {
      busy.current = false;
    }
  };
  const footer = (button: React.ReactNode) => (acts ? <div className="mt-8 flex justify-end">{button}</div> : null);
  const complete = () => void once(() => (acts ? acts.complete(task.id) : Promise.resolve(null)));

  if (task.status !== "OPEN") return null;

  if (needsUpload(task)) {
    return (
      <>
        <UploadArea onPick={acts ? (file) => once(() => acts.upload(task.id, file)) : null} />
        <FormError message={error} className="mt-4" />
      </>
    );
  }

  if (task.kind === "ACKNOWLEDGE") {
    const page = handbookMaterial(task);
    if (page) return <HandbookCard material={page} task={task} companyName={companyName} source={source} onRead={onRead} />;
    return (
      <>
        <FormError message={error} className="mt-4" />
        {footer(<PillButton onClick={complete}>{t("action.agree")}</PillButton>)}
      </>
    );
  }

  if (task.kind === "FILL_FIELDS") return <FieldsBody task={task} acts={acts} />;

  if (task.kind === "SIGN") return footer(<PillButton asLink={acts?.signHref(task.id)}>{t("action.sign")}</PillButton>);

  if (task.kind === "QUESTIONNAIRE") {
    return task.form ? footer(<PillButton asLink={acts?.formHref(task.id)}>{t("action.fillIn")}</PillButton>) : null;
  }

  return (
    <>
      <FormError message={error} className="mt-4" />
      {footer(<PillButton onClick={complete}>{t("action.markDone")}</PillButton>)}
    </>
  );
};

/** Drop a file or choose one; picking it uploads it, which closes the task. */
const UploadArea: React.FC<{ onPick: ((file: File) => Promise<unknown>) | null }> = ({ onPick }) => {
  const t = useTranslations("joiner");
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const take = async (file: File | undefined) => {
    if (!file || !onPick) return;
    setPicked(file.name);
    await onPick(file);
    setPicked(null);
  };
  return (
    <div
      className={cn(
        "mt-6 flex flex-col items-center gap-5 rounded-simple-dialog bg-subtle p-6 sm:flex-row sm:p-7",
        over && "ring-2 ring-inset ring-accent",
      )}
      onDragOver={(e) => {
        if (!onPick) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void take(e.dataTransfer.files[0]);
      }}
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-pill bg-card text-accent-text">
        <Icon icon={UploadIcon} className="size-6.5" />
      </span>
      <div className="hidden min-w-0 flex-1 flex-col sm:flex">
        <b className="font-heading text-hub-card text-primary">{t("window.dropHere")}</b>
        <span className="truncate text-body text-tertiary">{picked ? t("window.uploading", { name: picked }) : t("window.orChoose")}</span>
      </div>
      {onPick && (
        <>
          <input ref={input} type="file" className="hidden" onChange={(e) => {
            void take(e.target.files?.[0]);
            // The same file can be chosen again after a refusal.
            e.target.value = "";
          }} data-test="joiner-file" />
          <PillButton className="w-full sm:w-auto" onClick={() => input.current?.click()}>{t("action.chooseFile")}</PillButton>
        </>
      )}
    </div>
  );
};

/** The handbook page an acknowledgement names; Read the page opens it in full, where the joiner agrees. */
const HandbookCard: React.FC<{
  material: Material & { pageId: string };
  task: JoinerTask;
  companyName: string | null;
  source: JoinerLinkSource;
  onRead: (task: JoinerTask, page: HandbookPageView) => void;
}> = ({ material, task, companyName, source, onRead }) => {
  const t = useTranslations("joiner");
  const [page, setPage] = React.useState<HandbookPageView | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    let live = true;
    source.handbookPage(material.pageId).then(
      (p) => live && setPage(p),
      (e: unknown) => live && setError(reasonOf(e) ?? t("window.fileUnavailable")),
    );
    return () => { live = false; };
  }, [material.pageId, source, t]);
  const from = companyName ? t("window.handbookPage", { company: companyName }) : t("window.handbookPageNoCompany");
  return (
    <>
      <div className="mt-6 flex items-center gap-4 rounded-simple-dialog bg-subtle px-6 py-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-card text-accent-text">
          <Icon icon={FileVerifiedIcon} className="size-6" />
        </span>
        <div className="flex min-w-0 flex-col">
          <b className="truncate text-hub-card text-primary">{page?.title ?? material.name}</b>
          <span className="text-body text-tertiary">
            {page ? `${from} · ${t("window.readMinutes", { minutes: page.readMinutes })}` : from}
          </span>
        </div>
      </div>
      <FormError message={error} className="mt-4" />
      <div className="mt-8 flex justify-end">
        <PillButton onClick={() => page && onRead(task, page)}>{t("action.readPage")}</PillButton>
      </div>
    </>
  );
};

const FieldsBody: React.FC<{ task: JoinerTask; acts: JoinerActs | null }> = ({ task, acts }) => {
  const t = useTranslations("joiner");
  const [values, setValues] = React.useState<Record<string, unknown>>({});
  const [tried, setTried] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const busy = React.useRef(false);
  // Only optional fields left: they may all stay blank.
  const owed = (task.fields ?? []).some((f) => f.isRequired && !f.isFilled);
  const nothingGiven = owed && Object.keys(values).length === 0;
  const save = async () => {
    setTried(true);
    if (!acts || busy.current || nothingGiven) return;
    busy.current = true;
    setError(null);
    try {
      setError(await acts.fields(task.id, values));
    } finally {
      busy.current = false;
    }
  };
  return (
    <>
      <div className="mt-6 flex flex-col gap-4">
        {(task.fields ?? []).map((field) => (
          <TaskFieldInput
            key={field.id}
            field={field}
            value={values[field.id]}
            onChange={(v) => setValues((all) => ({ ...all, [field.id]: v }))}
            disabled={!acts}
          />
        ))}
      </div>
      <FieldError>{tried && nothingGiven ? t("window.fillSomething") : null}</FieldError>
      <FormError message={error} className="mt-4" />
      {acts && (
        <div className="mt-8 flex justify-end">
          <PillButton onClick={() => void save()}>{t("action.save")}</PillButton>
        </div>
      )}
    </>
  );
};
