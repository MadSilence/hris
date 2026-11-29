"use client";

import * as React from "react";
import { isSafeNoteHref, parseNote, type NoteMark, type NoteNode } from "../editor/noteDoc";

/*
 * A note drawn from its JSON, node by node, through the schema the backend validated (`NoteBody`). **Nothing is set as
 * HTML** — an unknown node is skipped, a link that is not https or mailto is drawn as text. A search's matches are
 * marked in place (N11).
 */

const num = (value: unknown, fallback: number): number => (typeof value === "number" && Number.isFinite(value) ? value : fallback);

/** The text with every case-insensitive occurrence of the query marked. */
const highlight = (text: string, query: string, key: string): React.ReactNode => {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return text;
  const lower = text.toLocaleLowerCase();
  const parts: React.ReactNode[] = [];
  let from = 0;
  let at = lower.indexOf(q);
  while (at >= 0) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <mark key={`${key}-h${at}`} className="note-hit">
        {text.slice(at, at + q.length)}
      </mark>,
    );
    from = at + q.length;
    at = lower.indexOf(q, from);
  }
  if (parts.length === 0) return text;
  if (from < text.length) parts.push(text.slice(from));
  return parts;
};

/** Italics are not part of the system (SPEC § 5): the mark is kept and drawn upright. */
const renderMarks = (text: React.ReactNode, marks: NoteMark[] | undefined, key: string): React.ReactNode =>
  (marks ?? []).reduce<React.ReactNode>((inner, mark, i) => {
    const k = `${key}-m${i}`;
    switch (mark.type) {
      case "bold":
        return (
          <strong key={k} className="font-semibold">
            {inner}
          </strong>
        );
      case "link": {
        const href = mark.attrs?.href;
        if (!isSafeNoteHref(href)) return inner;
        return (
          <a
            key={k}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="break-all text-accent-text underline underline-offset-2"
          >
            {inner}
          </a>
        );
      }
      default:
        return inner;
    }
  }, text);

const renderNode = (node: NoteNode, key: string, query: string): React.ReactNode => {
  const children = () => (node.content ?? []).map((child, i) => renderNode(child, `${key}-${i}`, query));
  switch (node.type) {
    case "text":
      return <React.Fragment key={key}>{renderMarks(highlight(node.text ?? "", query, key), node.marks, key)}</React.Fragment>;
    case "hardBreak":
      return <br key={key} />;
    case "mention":
      return (
        <span key={key} className="note-mention">
          @{highlight(String(node.attrs?.label ?? ""), query, key)}
        </span>
      );
    case "paragraph":
      return (
        <p key={key} className="min-h-[1lh]">
          {children()}
        </p>
      );
    case "bulletList":
      return (
        <ul key={key} className="list-disc pl-5">
          {children()}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} start={num(node.attrs?.start, 1)} className="list-decimal pl-5">
          {children()}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children()}</li>;
    default:
      return null;
  }
};

/** 14/22 Ink; long words and links break (NX01). */
export const NoteBodyView: React.FC<{ body: string; query?: string; className?: string }> = ({ body, query = "", className }) => {
  const doc = React.useMemo(() => parseNote(body), [body]);
  return (
    <div className={["text-body text-primary leading-[22px] [overflow-wrap:anywhere]", className].filter(Boolean).join(" ")}>
      {(doc.content ?? []).map((node, i) => renderNode(node, `n${i}`, query))}
    </div>
  );
};
