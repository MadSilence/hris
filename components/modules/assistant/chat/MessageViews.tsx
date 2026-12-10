"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AiMagicIcon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowReloadHorizontalIcon,
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  InboxIcon,
  Mail01Icon,
  PencilEdit02Icon,
  PlayIcon,
  Sent02Icon,
  SquareLock02Icon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { NodRing } from "@/components/desact/nod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { cn } from "@/lib/cn";
import type { AnswerBlock, AnswerPerson, AttachedFile, ChatMessage, DraftChannel } from "../model/types";
import { FileChip } from "../field/AiField";
import { AgentDraftCard } from "./AgentDraftCard";
import { applyProposalAction, dismissProposalAction } from "../actions";
import { ActionStatus } from "@/components/models/ActionStatus";

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "?";

const hhmm = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** The person's message: a bubble on the right, its files above the text. */
export const MeBubble: React.FC<{ text: string; files?: AttachedFile[] }> = ({ text, files }) => (
  <div className="flex flex-col items-end gap-1.5">
    {files?.map((file, i) => <FileChip key={`${file.name}-${i}`} file={file} />)}
    {text && (
      <p className="max-w-[85%] rounded-card rounded-br-glyph bg-mist px-3.5 py-2.5 text-body whitespace-pre-wrap text-primary">{text}</p>
    )}
  </div>
);

/** noddo's small mark beside every answer. */
const NoddoMark: React.FC = () => (
  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-accent-subtle">
    <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
  </span>
);

/** What noddo is doing right now, the ring beside it, skeleton lines under it. */
export const WorkingView: React.FC<{ line: string | null }> = ({ line }) => (
  <div className="flex gap-2.5" aria-live="polite">
    <NoddoMark />
    <div className="flex min-w-0 flex-1 flex-col gap-2.5 pt-1">
      <span className="flex items-center gap-2.5 text-body text-secondary">
        <NodRing size="sm" label="" />
        {line}
      </span>
      <Skeleton className="h-3 w-11/12" />
      <Skeleton className="h-3 w-4/5" />
      <Skeleton className="h-3 w-3/5" />
    </div>
  </div>
);

/** A person as a row: photo, name, the policy dot and what, and when. */
const PersonRow: React.FC<{ person: AnswerPerson }> = ({ person }) => (
  <li className="flex items-center gap-2.5 border-b border-divider py-1.5 last:border-b-0">
    <Avatar className="size-7">
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback name={person.name} className="text-hint">
        {initialsOf(person.name)}
      </AvatarFallback>
    </Avatar>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-body font-medium text-primary">{person.name}</span>
      <span className="flex min-w-0 items-center gap-1.5 text-label font-normal">
        {person.what && (
          <span className="flex shrink-0 items-center gap-1.5 text-secondary">
            {person.dot && <PolicyMarker color={person.dot} />}
            {person.what}
          </span>
        )}
        {person.when && <span className="truncate text-tertiary">{person.when}</span>}
      </span>
    </span>
  </li>
);

/** What an agent would say right now, framed apart from noddo's own words: nothing here was sent. */
export const TestRunBlock: React.FC<{ agentName: string; text: string; people: AnswerPerson[] }> = ({ agentName, text, people }) => {
  const t = useTranslations("assistant.agent");
  const empty = !text && people.length === 0;
  return (
    <div className="flex flex-col gap-2 rounded-card border border-dashed border-disabled bg-card px-3.5 py-3">
      <span className="flex items-center gap-1.5 text-label font-medium text-tertiary">
        <Icon icon={PlayIcon} size="sm" />
        {t("testRunLabel")}
      </span>
      <div className="flex gap-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent">
          <Icon icon={UserMultipleIcon} size="sm" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-body text-primary">
          <p>{t.rich("wouldTell", { name: agentName, b: (chunks) => <b className="font-medium">{chunks}</b> })}</p>
          {empty ? <p className="text-secondary">{t("testRunEmpty")}</p> : text ? <p>{text}</p> : null}
          {people.length > 0 && (
            <ul className="flex flex-col">
              {people.map((person) => (
                <PersonRow key={person.name} person={person} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

/** "Open in Calendar": where the answer lives. An arrow → always takes you to another screen. */
export const PlaceLink: React.FC<{ label: string; href: string; onNavigate?: () => void }> = ({ label, href, onNavigate }) => (
  <Link
    href={href}
    onClick={onNavigate}
    className="inline-flex h-8 w-fit items-center gap-1.5 rounded-control border border-field bg-card px-2.5 text-label text-accent-text no-underline outline-none hover:bg-subtle focus-visible:shadow-focus"
  >
    {label}
    <Icon icon={ArrowRight02Icon} size="sm" />
  </Link>
);

/** "Drafted by AI — review before …" over every draft. */
const DraftedLabel: React.FC<{ text: string }> = ({ text }) => (
  <span className="flex items-center gap-1.5 text-hint text-tertiary">
    <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
    {text}
  </span>
);

/** A drafted message: To, In, the text; Edit makes the text a field; nothing happens until Send. */
const DraftCard: React.FC<{
  block: Extract<AnswerBlock, { kind: "draft" }>;
  onChange: (block: AnswerBlock) => void;
}> = ({ block, onChange }) => {
  const t = useTranslations("assistant.draft");
  const [editing, setEditing] = React.useState(false);
  const [text, setText] = React.useState(block.text);
  const channelIcon = block.channel === "email" ? Mail01Icon : InboxIcon;

  if (block.state === "sent") {
    return (
      <div className="flex flex-col gap-2.5 rounded-card border border-divider bg-canvas px-4 py-3.5">
        <span className="flex items-center gap-1.5 text-hint text-status-approved-text">
          <Icon icon={CheckmarkCircle02Icon} size="sm" className="size-3.5 text-success" />
          {t("sentTo", { name: block.to, channel: block.channel, time: block.sentAt ?? "" })}
        </span>
        <p className="text-body whitespace-pre-wrap text-primary">{block.text}</p>
      </div>
    );
  }

  const setChannel = (channel: DraftChannel) => onChange({ ...block, channel });
  return (
    <div className="flex flex-col gap-2.5 rounded-card border border-divider bg-card px-4 py-3.5 shadow-card">
      <DraftedLabel text={t("label")} />
      <span className="flex items-center gap-2 text-label font-normal">
        <span className="w-5 text-tertiary">{t("to")}</span>
        <span className="text-primary">{block.to}</span>
      </span>
      <span className="flex items-center gap-2 text-label font-normal">
        <span className="w-5 text-tertiary">{t("in")}</span>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-7 items-center gap-1.5 rounded-control border border-field px-2 text-label text-primary outline-none hover:bg-subtle focus-visible:shadow-focus">
            <Icon icon={channelIcon} size="sm" />
            {t(block.channel)}
            <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onSelect={() => setChannel("inbox")}>{t("inbox")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setChannel("email")}>{t("email")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </span>
      {editing ? (
        <textarea
          value={text}
          autoFocus
          onChange={(event) => setText(event.target.value)}
          onBlur={() => onChange({ ...block, text })}
          rows={4}
          className="w-full resize-y rounded-control border border-strong px-2.5 py-2 text-body text-primary outline-none hover:bg-subtle focus:border-accent focus:shadow-focus"
        />
      ) : (
        <p className="text-body whitespace-pre-wrap text-primary">{block.text}</p>
      )}
      <div className="mt-1 flex items-center justify-between">
        <Button type="button" variant="secondary" size="sm" className="gap-1.5 px-2.5" onClick={() => setEditing(true)}>
          <Icon icon={PencilEdit02Icon} size="sm" />
          {t("edit")}
        </Button>
        <Button type="button" size="sm" className="gap-1.5 px-2.5" onClick={() => onChange({ ...block, text, state: "sent", sentAt: hhmm() })}>
          <Icon icon={Sent02Icon} size="sm" />
          {t("send")}
        </Button>
      </div>
    </div>
  );
};

type ChangeBlock = Extract<AnswerBlock, { kind: "change" }>;

/**
 * Apply and Dismiss of a change the server holds as a proposal. A proposal that went stale is said as such, not as an
 * error: the world moved since the card was made, and asking again makes a fresh one.
 */
const useProposal = (block: ChangeBlock, onChange: (block: AnswerBlock) => void) => {
  const t = useTranslations("assistant.draft");
  const [busy, setBusy] = React.useState(false);
  const run = async (dismiss: boolean) => {
    if (!block.proposalId) {
      onChange({ ...block, state: dismiss ? "dismissed" : "applied" });
      return;
    }
    setBusy(true);
    const result = await (dismiss ? dismissProposalAction : applyProposalAction)(block.proposalId);
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS) {
      onChange({ ...block, state: "failed", failure: result.errorMessage ?? undefined });
      return;
    }
    const status = result.data?.status;
    if (status === "APPLIED") onChange({ ...block, state: "applied" });
    else if (status === "DISMISSED") onChange({ ...block, state: "dismissed" });
    else onChange({ ...block, state: "failed", failure: t("stale") });
  };
  return { busy, apply: () => void run(false), dismiss: () => void run(true) };
};

/** A change drafted for the selected rows: who, from what, to what; Apply. */
const ChangeCard: React.FC<{ block: ChangeBlock; onChange: (block: AnswerBlock) => void }> = ({ block, onChange }) => {
  const t = useTranslations("assistant.draft");
  const { busy, apply, dismiss } = useProposal(block, onChange);
  const applied = block.state === "applied";
  const settled = block.state !== "draft";
  return (
    <div className={cn("flex flex-col gap-2.5 rounded-card border border-divider px-4 py-3.5", settled ? "bg-canvas" : "bg-card shadow-card")}>
      {applied ? (
        <span className="flex items-center gap-1.5 text-hint text-status-approved-text">
          <Icon icon={CheckmarkCircle02Icon} size="sm" className="size-3.5 text-success" />
          {t("applied", { time: hhmm() })}
        </span>
      ) : block.state === "dismissed" ? (
        <span className="text-hint text-secondary">{t("dismissed")}</span>
      ) : block.state === "failed" ? (
        <QuietLine icon={AlertCircleIcon} text={block.failure ?? t("stale")} />
      ) : (
        <DraftedLabel text={t("applyLabel")} />
      )}
      <ul className="flex flex-col">
        {block.changes.map((change) => (
          <li key={change.name} className="flex items-center gap-2 border-b border-divider py-1.5 text-body last:border-b-0">
            <span className="min-w-0 flex-1 truncate font-medium text-primary">{change.name}</span>
            <span className="text-secondary">{change.from}</span>
            <span aria-hidden className="text-tertiary">→</span>
            <span className="text-primary">{change.to}</span>
          </li>
        ))}
      </ul>
      {block.from && <span className="text-label font-normal text-secondary">{t("from", { date: block.from })}</span>}
      {!settled && (
        <div className="flex justify-end gap-2">
          {block.proposalId && (
            <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={dismiss}>
              {t("dismiss")}
            </Button>
          )}
          <Button type="button" size="sm" disabled={busy} onClick={apply}>
            {t("apply")}
          </Button>
        </div>
      )}
    </div>
  );
};

/** Copy · Ask again · Good answer · Bad answer, under an answer. */
const AnswerActions: React.FC<{ text: string; onAskAgain: () => void }> = ({ text, onAskAgain }) => {
  const t = useTranslations("assistant.message");
  const [rated, setRated] = React.useState<"good" | "bad" | null>(null);
  const action = (label: string, icon: Parameters<typeof Icon>[0]["icon"], onClick: () => void, on = false) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={on || undefined}
          onClick={onClick}
          className={cn(
            "flex size-8 items-center justify-center rounded-control outline-none hover:bg-mist focus-visible:shadow-focus",
            on ? "text-accent-text" : "text-tertiary hover:text-primary",
          )}
        >
          <Icon icon={icon} size="sm" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
  return (
    <div className="-ml-2 flex items-center gap-0.5">
      {action(t("copy"), Copy01Icon, () => {
        void navigator.clipboard?.writeText(text).then(() => toast(t("copied")));
      })}
      {action(t("askAgain"), ArrowReloadHorizontalIcon, onAskAgain)}
      {action(t("good"), ThumbsUpIcon, () => setRated(rated === "good" ? null : "good"), rated === "good")}
      {action(t("bad"), ThumbsDownIcon, () => setRated(rated === "bad" ? null : "bad"), rated === "bad")}
    </div>
  );
};

/** A calm line in the answer's place: an icon and grey words. */
const QuietLine: React.FC<{ icon: Parameters<typeof Icon>[0]["icon"]; text: string }> = ({ icon, text }) => (
  <p className="flex items-start gap-2 text-body text-secondary">
    <Icon icon={icon} size="sm" className="mt-0.5 shrink-0 text-tertiary" />
    {text}
  </p>
);

type NoddoMessageProps = {
  message: Extract<ChatMessage, { role: "noddo" }>;
  onBlockChange: (index: number, block: AnswerBlock) => void;
  onRetry: () => void;
  /** Says something in the chat on the person's behalf — "Test run". */
  onSay: (text: string) => void;
  onNavigate?: () => void;
};

/** One answer: its blocks in order, then the four small actions when there is something to act on. */
export const NoddoMessage: React.FC<NoddoMessageProps> = ({ message, onBlockChange, onRetry, onSay, onNavigate }) => {
  const t = useTranslations("assistant");
  const plain = message.blocks
    .map((b) => (b.kind === "text" ? b.text : b.kind === "people" ? b.people.map((p) => p.name).join(", ") : ""))
    .filter(Boolean)
    .join("\n");
  const answered = message.blocks.some((b) => b.kind === "text" || b.kind === "people");

  return (
    <div className="flex gap-2.5">
      <NoddoMark />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
        {message.blocks.map((block, i) => {
          switch (block.kind) {
            case "text":
              return (
                <p key={i} className="text-body whitespace-pre-wrap text-primary">
                  {block.text}
                </p>
              );
            case "people":
              return (
                <ul key={i} className="-mt-1 flex flex-col">
                  {block.people.map((person) => (
                    <PersonRow key={person.name} person={person} />
                  ))}
                </ul>
              );
            case "testRun":
              return <TestRunBlock key={i} agentName={block.agentName} text={block.text} people={block.people} />;
            case "link":
              return <PlaceLink key={i} label={block.label} href={block.href} onNavigate={onNavigate} />;
            case "draft":
              return <DraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} />;
            case "change":
              return <ChangeCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} />;
            case "agent":
              return (
                <AgentDraftCard
                  key={i}
                  block={block}
                  onChange={(next) => onBlockChange(i, next)}
                  onTestRun={() => onSay(t("agent.testRunAsk"))}
                  onNavigate={onNavigate}
                />
              );
            case "noAccess":
              return <QuietLine key={i} icon={SquareLock02Icon} text={block.text} />;
            case "cannotDo":
              return (
                <React.Fragment key={i}>
                  <p className="text-body text-primary">{block.text}</p>
                  {block.link && <PlaceLink label={block.link.label} href={block.link.href} onNavigate={onNavigate} />}
                </React.Fragment>
              );
            case "error":
              return (
                <div key={i} className="flex flex-col items-start gap-2">
                  <QuietLine icon={AlertCircleIcon} text={t("answer.error")} />
                  <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                    {t("answer.tryAgain")}
                  </Button>
                </div>
              );
            case "notConnected":
              return <QuietLine key={i} icon={AlertCircleIcon} text={t("answer.notConnected")} />;
            default: {
              // Every kind has its view: a new kind without one fails to compile instead of showing nothing.
              const unshown: never = block;
              return unshown;
            }
          }
        })}
        {answered && <AnswerActions text={plain} onAskAgain={onRetry} />}
      </div>
    </div>
  );
};

/** The person moved to another page with the panel open: a thin line, the chat goes on. */
export const MoveLine: React.FC<{ page: string }> = ({ page }) => {
  const t = useTranslations("assistant.message");
  return (
    <p className="flex items-center gap-2.5 text-hint leading-5 text-tertiary">
      <span className="h-px flex-1 bg-divider" />
      {t("nowOn", { page })}
      <span className="h-px flex-1 bg-divider" />
    </p>
  );
};
