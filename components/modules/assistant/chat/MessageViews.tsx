"use client";

import * as React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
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
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { showError } from "@/lib/errors/errorToast";
import { formatTime } from "@/lib/date";
import type { AnswerBlock, AnswerPerson, AttachedFile, ChatMessage, DraftChannel } from "../model/types";
import type { DataBlock, Place } from "../model/blocks";
import { FileChip } from "../field/AiField";
import { AgentDraftCard } from "./AgentDraftCard";
import { ANSWER_TEXT, CARD_FRAME } from "./cardFrame";
import { DraftedLabel } from "./DraftCard";
import { FormDraftCard } from "./FormDraftCard";
import { HubDraftCard } from "./HubDraftCard";
import { PolicyDraftCard } from "./PolicyDraftCard";
import { RoleDraftCard } from "./RoleDraftCard";
import { TemplateDraftCard } from "./TemplateDraftCard";
import { Markdown, plainOfMarkdown } from "./Markdown";
import {
  ActionCard,
  ChoiceButtons,
  DataBlockView,
  LimitNote,
  PageCard,
  PartialLine,
  WorkingSteps,
  useAnswerWords,
  type WorkingStepView,
} from "./answers";
import { initialsOf } from "@/models/user/personName";

const HelpArticleDialog = dynamic(() => import("./HelpArticleDialog").then((m) => m.HelpArticleDialog), { ssr: false });

/** The moment, as the product writes a time — kept as text on the block, so it is written when it happens. */
const hhmm = () => formatTime(new Date());

/** The person's message: a bubble on the right, its files above the text. */
export const MeBubble: React.FC<{ text: string; files?: AttachedFile[] }> = ({ text, files }) => (
  <div className="flex flex-col items-end gap-1.5">
    {files?.map((file, i) => <FileChip key={`${file.name}-${i}`} file={file} />)}
    {text && (
      <p className="max-w-[85%] rounded-card rounded-br-glyph bg-mist px-3.5 py-2.5 text-asked-panel whitespace-pre-wrap text-primary @min-[600px]/thread:text-asked">{text}</p>
    )}
  </div>
);

/** noddo's small mark beside every answer. */
const NoddoMark: React.FC = () => (
  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-accent-subtle">
    <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
  </span>
);

/** What noddo is doing right now, step by step. */
export const WorkingView: React.FC<{ steps: WorkingStepView[] }> = ({ steps }) => {
  const t = useTranslations("assistant.live.working");
  return (
    <div className="flex gap-2.5">
      <NoddoMark />
      <div className="min-w-0 flex-1 pt-1">
        <WorkingSteps steps={steps} fallback={t("other")} />
      </div>
    </div>
  );
};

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
    className="inline-flex h-8 w-fit items-center gap-1.5 rounded-control border border-accent-muted bg-card px-2.5 text-label text-accent-text no-underline outline-none hover:bg-subtle focus-visible:shadow-focus"
  >
    {label}
    <Icon icon={ArrowRight02Icon} size="sm" className="size-3.5" />
  </Link>
);

/** A drafted message: To, In, the text; Edit makes the text a field; nothing happens until Send. */
const MessageDraftCard: React.FC<{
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
    <div className={cn("flex flex-col gap-2.5 px-4 py-3.5", CARD_FRAME)}>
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

// Loaded when first drawn: the card speaks the automations' words, and their modules reach back into this one.
const FlowDraftCard = React.lazy(() => import("./FlowDraftCard").then((m) => ({ default: m.FlowDraftCard })));

const DocumentDraftCard = React.lazy(() => import("./DocumentDraftCard").then((m) => ({ default: m.DocumentDraftCard })));

/** Copy · Ask again, under an answer. Nothing rates an answer: no rating would be kept anywhere. */
export const AnswerActions: React.FC<{ text: string; onAskAgain?: () => void }> = ({ text, onAskAgain }) => {
  const t = useTranslations("assistant.message");
  const tCommon = useTranslations("common");
  const copy = async () => {
    if (await copyText(text)) toast(t("copied"));
    else showError(new Error(tCommon("states.copyFailed")));
  };
  const action = (label: string, icon: Parameters<typeof Icon>[0]["icon"], onClick: () => void) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="flex size-8 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={icon} size="sm" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
  return (
    <div className="-ml-2 flex items-center gap-0.5">
      {action(t("copy"), Copy01Icon, () => void copy())}
      {onAskAgain && action(t("askAgain"), ArrowReloadHorizontalIcon, onAskAgain)}
    </div>
  );
};

/** A calm line in the answer's place: an icon and grey words. */
const QuietLine: React.FC<{ icon: Parameters<typeof Icon>[0]["icon"]; text: string }> = ({ icon, text }) => (
  <p className={cn("flex items-start gap-2 text-secondary", ANSWER_TEXT)}>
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

const firstPlace = (blocks: AnswerBlock[]): Place | null => {
  for (const b of blocks) {
    if (b.kind !== "data" || !("place" in b.block) || !b.block.place) continue;
    return b.block.place;
  }
  return null;
};

/** A list in the words: steps or bullets. */
const STEPS = /^\s*(?:\d+\.|[-*])\s/m;

const pathOf = (href: string) => href.split("?")[0];

/** A page card to the page the facts already link to, only less exactly — the list's own link wins. */
const isEchoOf = (block: DataBlock, place: Place | null): boolean =>
  block.kind === "page" && place !== null && pathOf(block.href) === pathOf(place.href);

/** The one way out an answer carries, under its cards: the place its first block lives, unless a page card leads elsewhere. */
const placeOf = (blocks: AnswerBlock[]): Place | null => {
  const place = firstPlace(blocks);
  if (blocks.some((b) => b.kind === "data" && b.block.kind === "page" && !isEchoOf(b.block, place))) return null;
  return place;
};

/**
 * One answer: the words, the facts drawn from the data, the one link to where they live, any card, then Copy · Ask
 * again when there is something to copy.
 */
export const NoddoMessage: React.FC<NoddoMessageProps> = ({ message, onBlockChange, onRetry, onSay, onNavigate }) => {
  const t = useTranslations("assistant");
  const words = useAnswerWords();
  const [help, setHelp] = React.useState<string | null>(null);
  const data = message.blocks.flatMap((b) => (b.kind === "data" ? [b.block] : []));
  const plain = message.blocks
    .map((b) =>
      b.kind === "text"
        ? plainOfMarkdown(b.text)
        : b.kind === "data"
          ? words.plainOf(b.block)
          : b.kind === "people"
            ? b.people.map((p) => p.name).join(", ")
            : b.kind === "partial"
              ? b.text
              : "",
    )
    .filter(Boolean)
    .join("\n\n");
  const answered = message.blocks.some((b) => b.kind === "text" || b.kind === "people" || b.kind === "data" || b.kind === "partial");
  // The line that says an answer is not whole has its own Ask again.
  const unfinished = message.blocks.some((b) => b.kind === "unfinished");
  const place = placeOf(message.blocks);
  const listPlace = firstPlace(message.blocks);
  const lastData = data.length ? message.blocks.findLastIndex((b) => b.kind === "data" && !isEchoOf(b.block, listPlace)) : -1;

  // "Take me there" is the card with Go; an answer that says how, or shows something, ends with a button to the page.
  const alone = !message.blocks.some((b) => (b.kind === "text" ? STEPS.test(b.text) : b.kind === "data" ? b.block.kind !== "page" && b.block.kind !== "choices" : b.kind !== "partial"));

  const dataView = (block: DataBlock, i: number) => {
    if (isEchoOf(block, listPlace)) return null;
    if (block.kind === "page") {
      return alone
        ? <PageCard key={i} block={block} onNavigate={onNavigate} />
        : <PlaceLink key={i} label={words.openPage(block)} href={block.href} onNavigate={onNavigate} />;
    }
    if (block.kind === "choices") return <ChoiceButtons key={i} block={block} onChoose={onSay} />;
    return <DataBlockView key={i} block={block} onHelp={setHelp} onNavigate={onNavigate} />;
  };

  return (
    <div className="flex gap-2.5">
      <NoddoMark />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 pt-1">
        {message.blocks.map((block, i) => {
          switch (block.kind) {
            case "text":
              return <Markdown key={i} text={block.text} onHelp={setHelp} onNavigate={onNavigate} className="w-full" />;
            case "data":
              return (
                <React.Fragment key={i}>
                  {dataView(block.block, i)}
                  {i === lastData && place && <PlaceLink label={words.place(place)} href={place.href} onNavigate={onNavigate} />}
                </React.Fragment>
              );
            case "people":
              return (
                <ul key={i} className="-mt-1 flex w-full flex-col">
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
              return <MessageDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} />;
            case "change":
              return (
                <ActionCard
                  key={i}
                  block={block}
                  createdAt={message.at}
                  onChange={(next) => onBlockChange(i, next)}
                  onAskAgain={onRetry}
                  onNavigate={onNavigate}
                />
              );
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
            case "flowDraft":
              return (
                <React.Suspense key={i} fallback={null}>
                  <FlowDraftCard block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />
                </React.Suspense>
              );
            case "formDraft":
              return <FormDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />;
            case "templateDraft":
              return <TemplateDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />;
            case "documentDraft":
              return (
                <React.Suspense key={i} fallback={null}>
                  <DocumentDraftCard block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />
                </React.Suspense>
              );
            case "hubDraft":
              return <HubDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />;
            case "policyDraft":
              return <PolicyDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />;
            case "roleDraft":
              return <RoleDraftCard key={i} block={block} onChange={(next) => onBlockChange(i, next)} onNavigate={onNavigate} />;
            case "noAccess":
              return <QuietLine key={i} icon={SquareLock02Icon} text={block.text} />;
            case "cannotDo":
              return (
                <React.Fragment key={i}>
                  <p className={cn("text-primary", ANSWER_TEXT)}>{block.text}</p>
                  {block.link && <PlaceLink label={block.link.label} href={block.link.href} onNavigate={onNavigate} />}
                </React.Fragment>
              );
            case "partial":
              return <PartialLine key={i} text={block.text} />;
            case "limit":
              // A chat kept in the browser can still hold a refusal as an answer; it reads the same there.
              return <LimitNote key={i} limit={{ code: block.code, params: block.params }} />;
            case "error":
              return (
                <div key={i} className="flex flex-col items-start gap-2">
                  <QuietLine icon={AlertCircleIcon} text={t("answer.error")} />
                  <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                    {t("answer.tryAgain")}
                  </Button>
                </div>
              );
            case "unfinished":
              return (
                <div key={i} className="flex flex-col items-start gap-2">
                  <QuietLine icon={AlertCircleIcon} text={t(`answer.unfinished.${block.why}`)} />
                  {block.why !== "fileGone" && (
                    <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                      {t("message.askAgain")}
                    </Button>
                  )}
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
        {answered && <AnswerActions text={plain} onAskAgain={unfinished ? undefined : onRetry} />}
      </div>
      {help && <HelpArticleDialog slug={help} onClose={() => setHelp(null)} onHelp={setHelp} />}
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
