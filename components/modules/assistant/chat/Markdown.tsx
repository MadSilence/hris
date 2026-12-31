"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ANSWER_TEXT } from "./cardFrame";

/**
 * The few shapes an answer may take — paragraphs, **bold**, bullets, numbered steps and links — read from the model's
 * text and drawn as React nodes. Nothing in the text becomes markup: whatever HTML it holds shows as the characters
 * it is, and a link leads only to a place inside noddo.
 */

type Block =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "steps"; items: string[]; start: number };

const BULLET = /^\s*[-*•]\s+(.*)$/;
const STEP = /^\s*(\d{1,3})[.)]\s+(.*)$/;
const HEADING = /^\s*#{1,6}\s+(.*)$/;

export const parseBlocks = (text: string): Block[] => {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
    paragraph = [];
  };
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const bullet = BULLET.exec(line);
    const step = STEP.exec(line);
    const heading = HEADING.exec(line);
    const last = blocks.at(-1);
    if (!line.trim()) {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ kind: "heading", text: heading[1] });
    } else if (bullet) {
      flush();
      const prev = blocks.at(-1);
      if (prev?.kind === "bullets") prev.items.push(bullet[1]);
      else blocks.push({ kind: "bullets", items: [bullet[1]] });
    } else if (step) {
      flush();
      const prev = blocks.at(-1);
      if (prev?.kind === "steps") prev.items.push(step[2]);
      else blocks.push({ kind: "steps", items: [step[2]], start: Number(step[1]) });
    } else if (paragraph.length === 0 && (last?.kind === "bullets" || last?.kind === "steps") && /^\s{2,}/.test(line)) {
      // An indented line goes on with the item above it.
      last.items[last.items.length - 1] += ` ${line.trim()}`;
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
};

/** An in-app path; anything that could leave noddo or run code is not a link. */
export const safeHref = (href: string): string | null =>
  /^\/(?!\/)[\w\-./?=&%#:+,~]*$/.test(href) && !href.includes("\\") ? href : null;

const helpSlugOf = (href: string): string | null => /^\/help\/([a-z0-9-]+)\/?$/.exec(href)?.[1] ?? null;

const INLINE = /\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;

/** The text with its marks taken off: what Copy and screen readers get. */
export const plainOfMarkdown = (text: string): string =>
  parseBlocks(text)
    .map((b) => {
      const strip = (s: string) => s.replace(INLINE, (_m, bold: string, label: string) => bold ?? label);
      if (b.kind === "bullets") return b.items.map((i) => `- ${strip(i)}`).join("\n");
      if (b.kind === "steps") return b.items.map((i, n) => `${b.start + n}. ${strip(i)}`).join("\n");
      return strip(b.text);
    })
    .join("\n\n");

type InlineProps = { text: string; onHelp?: (slug: string) => void; onNavigate?: () => void };

const Inline: React.FC<InlineProps> = ({ text, onHelp, onNavigate }) => {
  const nodes: React.ReactNode[] = [];
  let at = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > at) nodes.push(text.slice(at, index));
    const [whole, bold, label, href] = match;
    if (bold !== undefined) {
      nodes.push(
        <strong key={index} className="font-semibold">
          <Inline text={bold} onHelp={onHelp} onNavigate={onNavigate} />
        </strong>,
      );
    } else {
      const safe = safeHref(href);
      const slug = safe ? helpSlugOf(safe) : null;
      const linkClass =
        "font-medium text-accent-text underline decoration-accent-muted underline-offset-3 outline-none hover:decoration-accent-text focus-visible:shadow-focus";
      if (slug && onHelp) {
        nodes.push(
          <button key={index} type="button" onClick={() => onHelp(slug)} className={cn(linkClass, "text-left")}>
            {label}
          </button>,
        );
      } else if (safe && !slug) {
        nodes.push(
          <Link key={index} href={safe} onClick={onNavigate} className={linkClass}>
            {label}
          </Link>,
        );
      } else {
        nodes.push(label ?? whole);
      }
    }
    at = index + whole.length;
  }
  if (at < text.length) nodes.push(text.slice(at));
  return <>{nodes}</>;
};

type MarkdownProps = InlineProps & { className?: string };

/** An answer's words, in the shapes the answer may take. */
export const Markdown: React.FC<MarkdownProps> = ({ text, onHelp, onNavigate, className }) => (
  <div className={cn("flex flex-col text-primary", ANSWER_TEXT, className)}>
    {parseBlocks(text).map((block, i) => {
      const inline = (t: string) => <Inline text={t} onHelp={onHelp} onNavigate={onNavigate} />;
      switch (block.kind) {
        case "paragraph":
          return (
            <p key={i} className="mb-2.5 whitespace-pre-wrap last:mb-0">
              {inline(block.text)}
            </p>
          );
        case "heading":
          return (
            <p key={i} className="mb-2.5 pt-1 font-semibold last:mb-0">
              {inline(block.text)}
            </p>
          );
        case "bullets":
          return (
            <ul key={i} className="mb-3 flex list-disc flex-col gap-1 pl-5.5 marker:text-tertiary last:mb-0">
              {block.items.map((item, n) => (
                <li key={n}>{inline(item)}</li>
              ))}
            </ul>
          );
        case "steps":
          return (
            <ol key={i} start={block.start} className="mb-3 flex list-decimal flex-col gap-1 pl-5.5 marker:text-tertiary last:mb-0">
              {block.items.map((item, n) => (
                <li key={n}>{inline(item)}</li>
              ))}
            </ol>
          );
      }
    })}
  </div>
);
