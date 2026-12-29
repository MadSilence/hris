"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { QueryClientContext } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import {
  AiMagicIcon,
  Alert02Icon,
  ArrowRight02Icon,
  CalendarAdd01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  PencilEdit02Icon,
  Sent02Icon,
  Tick02Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { ActionStatus } from "@/components/models/ActionStatus";
import { cn } from "@/lib/cn";
import { messageForCode } from "@/lib/errors/errorMessages";
import { reportDraftHref } from "@/lib/reportDraftHandoff";
import { applyProposalAction, dismissProposalAction } from "../../actions";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import type { AnswerBlock, ChangeVerb } from "../../model/types";
import { AnswerCard, Face } from "./AnswerCard";
import { PeopleChanges } from "./PeopleChanges";
import { formatTime } from "@/lib/date";
import { useProposalWords } from "./useProposalWords";

const DraftRequestWindow = dynamic(() => import("./DraftRequestWindow").then((m) => m.DraftRequestWindow), { ssr: false });

type ChangeBlock = Extract<AnswerBlock, { kind: "change" }>;

const profileHref = (personId: string) => `/organization/people/${encodeURIComponent(personId)}`;

/** A proposal lives this long on the server; after it, the card says so instead of offering a button that fails. */
const DRAFT_LIFE_MS = 30 * 60 * 1000;

/** The moment, as the product writes a time — kept as text on the block, so it is written when it happens. */
const hhmm = () => formatTime(new Date());

const MAIN_ICON: Record<ChangeVerb, Parameters<typeof Icon>[0]["icon"]> = {
  send: Sent02Icon,
  approve: Tick02Icon,
  decline: Cancel01Icon,
  save: Tick02Icon,
  apply: Tick02Icon,
};

const NOTE_ICON = { people: UserIcon, calendar: CalendarAdd01Icon } as const;

const useExpired = (createdAt: string, live: boolean) => {
  const deadline = Date.parse(createdAt) + DRAFT_LIFE_MS;
  const [expired, setExpired] = React.useState(() => live && Date.now() >= deadline);
  React.useEffect(() => {
    if (!live || expired) return;
    const timer = setTimeout(() => setExpired(true), Math.max(0, deadline - Date.now()));
    return () => clearTimeout(timer);
  }, [live, expired, deadline]);
  return expired;
};

/**
 * A change noddo drafted: what it does, row by row, and the button that does it. Nothing happens before that button;
 * after it the card becomes the one line that records what was done. A proposal that went stale is said as such,
 * not as an error: the world moved since the card was made, and asking again makes a fresh one.
 */
export const ActionCard: React.FC<{
  block: ChangeBlock;
  createdAt: string;
  onChange: (block: AnswerBlock) => void;
  /** Without it the expired card offers nothing: on the proposals page the asking happened outside noddo. */
  onAskAgain?: () => void;
  onNavigate?: () => void;
}> = ({ block, createdAt, onChange, onAskAgain, onNavigate }) => {
  const t = useTranslations("assistant.answers.card");
  const tDraft = useTranslations("assistant.draft");
  const say = useProposalWords();
  const [busy, setBusy] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [comment, setComment] = React.useState(block.edit?.kind === "comment" ? block.edit.text : "");
  const verb: ChangeVerb = block.verb ?? "apply";
  const router = useRouter();
  const queries = React.useContext(QueryClientContext);
  const report = block.edit?.kind === "report" ? block.edit : null;
  const expired = useExpired(createdAt, block.state === "draft" || block.state === "failed");

  const run = async (dismiss: boolean) => {
    if (!block.proposalId) {
      onChange({ ...block, state: dismiss ? "dismissed" : "applied", appliedAt: hhmm() });
      return;
    }
    setBusy(true);
    const proposalId = block.proposalId;
    const result = dismiss
      ? await dismissProposalAction(proposalId)
      // A change that asks "confirm it is you" on its own screen asks it here too, then applies once more.
      : await withStepUpAction(() => applyProposalAction(proposalId, block.edit?.kind === "comment" ? { comment } : {}));
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS) {
      onChange({ ...block, state: "failed", failure: result.errorMessage ?? undefined });
      return;
    }
    const status = result.data?.status;
    const sentTo = result.data && "sentTo" in result.data && typeof result.data.sentTo === "string" ? result.data.sentTo : null;
    if (status === "APPLIED") {
      // The page beside the chat may show what was just changed.
      void queries?.invalidateQueries();
      const refused = result.data && "refused" in result.data && Array.isArray(result.data.refused) ? result.data.refused : [];
      onChange({ ...block, state: "applied", appliedAt: hhmm(), sentTo, ...(refused.length > 0 ? { refused } : {}) });
    }
    else if (status === "DISMISSED") onChange({ ...block, state: "dismissed" });
    else onChange({ ...block, state: "failed", failure: tDraft("stale") });
  };

  // A report is saved in its editor, never from the card: the proposal is withdrawn and the card keeps the draft, so
  // it can open it again.
  const openReport = () => {
    if (!report) return;
    const href = reportDraftHref(block.proposalId ?? block.id, {
      name: report.name,
      definition: report.definition,
      conversationId: report.conversationId ?? null,
    });
    if (block.proposalId && !block.openedAt) void dismissProposalAction(block.proposalId);
    onChange({ ...block, openedAt: block.openedAt ?? hhmm() });
    onNavigate?.();
    router.push(href);
  };

  // Sent through the request window instead: the draft is withdrawn so its own button cannot file it a second time.
  const sentFromWindow = (approverName: string | null) => {
    if (block.proposalId) void dismissProposalAction(block.proposalId);
    onChange({ ...block, state: "applied", appliedAt: hhmm(), sentTo: approverName });
  };

  if (block.state === "applied") {
    const done =
      verb === "send" && block.sentTo
        ? t("sentTo", { name: block.sentTo })
        : block.done
          ? say(block.done)
          : block.title
          ? `${t(`done.${verb}`)} · ${say(block.title)}`
          : t(`done.${verb}`);
    const line = (
      <p className="flex items-center gap-2 text-body">
        <Icon icon={CheckmarkCircle02Icon} size="md" className="shrink-0 text-success" />
        <span className="font-medium text-primary">{done}</span>
        {block.appliedAt && <span className="text-tertiary">· {block.appliedAt}</span>}
      </p>
    );
    if (!block.refused?.length) return line;
    return (
      <div className="flex flex-col gap-1.5">
        {line}
        {block.refused.map(({ code, names }) => (
          <p key={code} className="flex items-start gap-2 text-label font-normal text-status-pending-text">
            <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0" />
            {t("notChanged", { names: names.join(", "), reason: messageForCode(code) })}
          </p>
        ))}
      </div>
    );
  }
  if (block.state === "dismissed") return <p className="text-body text-secondary">{t("dismissed")}</p>;
  if (report && block.openedAt) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-body">
        <Icon icon={CheckmarkCircle02Icon} size="md" className="shrink-0 text-success" />
        <span className="font-medium text-primary">{t("openedInEditor")}</span>
        <span className="text-tertiary">· {block.openedAt}</span>
        <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={openReport}>
          {t("openAgain")}
          <Icon icon={ArrowRight02Icon} size="sm" />
        </Button>
      </p>
    );
  }

  const isPeople = block.changes.some((change) => change.person);
  const mainSecondary = verb === "decline";
  return (
    <div className="flex w-full flex-col gap-2.5">
      <AnswerCard className={cn("px-4.5 pt-4 pb-3.5", expired && "opacity-60")}>
        <span className="flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
          {t(`label.${verb}`)}
        </span>
        {block.title && <p className="mt-3.5 text-card-title text-primary">{say(block.title)}</p>}
        {isPeople && <PeopleChanges changes={block.changes} />}
        {(!isPeople || block.from) && <dl className="mt-2.5 flex flex-col">
          {!isPeople && block.changes.map((change, i) => (
            <div key={i} className="flex min-h-8.5 items-center gap-3 text-label font-normal">
              <dt className="w-26 shrink-0 text-tertiary">{say(change.name)}</dt>
              <dd className="flex min-w-0 flex-wrap items-center gap-1.5 text-primary">
                {change.from ? (
                  <>
                    <span className="text-tertiary">{say(change.from)}</span>
                    <Icon icon={ArrowRight02Icon} size="sm" className="size-3.5 text-tertiary" />
                    <span className="font-semibold">{say(change.to)}</span>
                  </>
                ) : (
                  <>
                    {change.face && <Face name={say(change.to)} url={change.face.avatarUrl} className="size-5" />}
                    <span>{say(change.to)}</span>
                  </>
                )}
              </dd>
            </div>
          ))}
          {block.from && (
            <div className="flex min-h-8.5 items-center gap-3 text-label font-normal">
              <dt className="w-26 shrink-0 text-tertiary">{t("from")}</dt>
              <dd className="text-primary">{say(block.from)}</dd>
            </div>
          )}
        </dl>}
        {(block.notes ?? []).map((note, i) => (
          <p key={i} className="mt-2.5 flex items-start gap-2 text-label font-normal text-secondary">
            <Icon icon={NOTE_ICON[note.about]} size="sm" className="mt-px shrink-0" />
            {say(note.text)}
          </p>
        ))}
        {(block.warnings ?? []).map((warning, i) => (
          <p key={i} className="mt-2.5 flex items-start gap-2 text-label font-normal text-status-pending-text">
            <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0" />
            {say(warning)}
          </p>
        ))}
        {block.state === "failed" && !expired && (
          <p className="mt-2.5 flex items-start gap-2 text-label font-normal text-secondary">
            <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
            {t("failed", { reason: block.failure ?? tDraft("stale") })}
          </p>
        )}
        {expired && (
          <p className="mt-2.5 flex items-start gap-2 text-label font-normal text-secondary">
            <Icon icon={Clock01Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
            {t("expired")}
          </p>
        )}
        {!expired && block.edit?.kind === "comment" && (
          <Input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            disabled={busy}
            maxLength={1000}
            placeholder={t("comment")}
            aria-label={t("comment")}
            className="mt-4 h-10"
          />
        )}
        {!expired && (
          <div className={cn("flex items-center justify-between gap-2", block.edit?.kind === "comment" ? "mt-3" : "mt-4")}>
            <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => void run(true)}>
              {t("dismiss")}
            </Button>
            <span className="flex items-center gap-2">
              {block.edit?.kind === "timeOffRequest" && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  className="gap-1.5"
                  onClick={() => setEditing(true)}
                >
                  <Icon icon={PencilEdit02Icon} size="sm" />
                  {t("edit")}
                </Button>
              )}
              {block.edit?.kind === "profile" && (
                <Button asChild variant="secondary" size="sm" className="gap-1.5">
                  <Link href={profileHref(block.edit.personId)} onClick={onNavigate}>
                    <Icon icon={PencilEdit02Icon} size="sm" />
                    {t("edit")}
                  </Link>
                </Button>
              )}
              <Button
                type="button"
                variant={mainSecondary ? "secondary" : "primary"}
                size="sm"
                loading={busy}
                className="gap-1.5"
                onClick={() => (report ? openReport() : void run(false))}
              >
                {report ? (
                  <>
                    {t("openInEditor")}
                    <Icon icon={ArrowRight02Icon} size="sm" />
                  </>
                ) : (
                  <>
                    <Icon icon={MAIN_ICON[verb]} size="sm" />
                    {block.state === "failed" ? t("tryAgain") : t(`button.${verb}`)}
                  </>
                )}
              </Button>
            </span>
          </div>
        )}
      </AnswerCard>
      {editing && block.edit?.kind === "timeOffRequest" && (
        <DraftRequestWindow draft={block.edit} onSent={sentFromWindow} onClose={() => setEditing(false)} />
      )}
      {expired && onAskAgain && (
        <Button type="button" variant="secondary" size="sm" className="w-fit" onClick={onAskAgain}>
          {t("askAgain")}
        </Button>
      )}
    </div>
  );
};
