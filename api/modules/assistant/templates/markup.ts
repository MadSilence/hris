import type { DocMark, DocNode } from "@/components/modules/hub/document";
import { FILL_IN_KINDS, type SignerKind, type TemplateSigner } from "@/models/documentTemplates";

/*
 * A template's text as the model reads and writes it: one block a line, so a text that is still arriving can be read up
 * to its last whole line. What is not text stands in double braces.
 */

export const MARKUP = `The text's format, one block a line:
- "# " starts the document's title, "## " a heading, "### " a section's heading. "- " starts a bulleted item, "1. " a numbered one. Any other line is a paragraph. "---" is a dividing line.
- Inside a line: <b>…</b>, <i>…</i> and <u>…</u>. No other markup, no Markdown marks, no tables.
- {{field:KEY}} is where a person's or the company's own value goes, KEY one of the fields listed.
- {{write:WHAT|EXAMPLE}} is something only the author knows and no field holds: WHAT names it in two to five words ("City of the court"), EXAMPLE is one short example ("Berlin").
- {{fill:KIND|WHAT}} is something the person types when signing ("Bank account"); KIND is text, email, phone, date or address.
- {{sign:WHO|LABEL}} on a line of its own is a place to sign: WHO is PERSON (whom the document is about), MANAGER (their manager) or GUEST (somebody outside the company), LABEL what stands under the line ("Employee").`;

const MARKS = { b: "bold", i: "italic", u: "underline", mark: "highlight", s: "strike" } as const;
type Tag = keyof typeof MARKS;
const tagOf = (mark: string): Tag | undefined => (Object.keys(MARKS) as Tag[]).find((tag) => MARKS[tag] === mark);

const SIGNERS: readonly SignerKind[] = ["PERSON", "MANAGER", "GUEST"];
const MAX_SIGNERS = 10;
const NAME_MAX = 80;
const HINT_MAX = 200;

/** Neither braces nor control characters: the server refuses them inside a name. */
const plain = (value: string, max: number) => value.replace(/[{}\p{Cc}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);
const unescaped = (text: string) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escaped = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type ReadOptions = {
  /** The fields a text may use; another key becomes a word to write. */
  fields: ReadonlySet<string>;
  /** Starts every id: a text read again and again as it arrives keeps its ids. */
  prefix: string;
  /** The nodes {{keep:N}} stands for, when a part of an existing text is rewritten. */
  kept?: DocNode[];
  /** Who signs already; a new text makes its own. */
  signers?: TemplateSigner[];
};

export type ReadText = { blocks: DocNode[]; signers: TemplateSigner[] };

/** Reads the model's text. What it cannot place is kept as plain text, never dropped. */
export const readMarkup = (source: string, { fields, prefix, kept = [], signers: known }: ReadOptions): ReadText => {
  const signers: TemplateSigner[] = known ? [...known] : [];
  const waiting: { node: DocNode }[] = [];
  let ids = 0;
  const id = (letter: string) => `${letter}${prefix}${++ids}`;

  const place = (inside: string): DocNode | null => {
    const [, name = "", rest = ""] = /^\s*([a-z]+)\s*:([\s\S]*)$/i.exec(inside) ?? [];
    const [first = "", second = ""] = rest.split("|");
    switch (name.toLowerCase()) {
      case "field": {
        const key = rest.trim();
        const found = fields.has(key) ? key : fields.has(`field:${key}`) ? `field:${key}` : null;
        if (found) return { type: "field", attrs: { key: found } };
        const hint = plain(key.replace(/^field:/, "").replace(/([a-z])([A-Z])/g, "$1 $2"), HINT_MAX);
        return hint ? { type: "toWrite", attrs: { id: id("w"), hint: hint.charAt(0).toUpperCase() + hint.slice(1) } } : null;
      }
      case "write": {
        const hint = plain(first, HINT_MAX);
        const example = plain(second, HINT_MAX);
        return hint ? { type: "toWrite", attrs: { id: id("w"), hint, ...(example ? { example } : {}) } } : null;
      }
      case "fill": {
        const kind = (FILL_IN_KINDS as readonly string[]).includes(first.trim()) ? first.trim() : "text";
        const node: DocNode = { type: "fillIn", attrs: { id: id("f"), name: plain(second, NAME_MAX) || null, kind, signer: null, profileField: null } };
        waiting.push({ node });
        return node;
      }
      case "keep":
        return kept[Number(first.trim())] ?? null;
      default:
        return null;
    }
  };

  const inline = (line: string): DocNode[] => {
    const out: DocNode[] = [];
    const on: Tag[] = [];
    const say = (text: string) => {
      if (!text) return;
      const marks: DocMark[] = [...new Set(on)].map((tag) => ({ type: MARKS[tag] }));
      out.push({ type: "text", text: unescaped(text), ...(marks.length > 0 ? { marks } : {}) });
    };
    let at = 0;
    for (const found of line.matchAll(/\{\{([^{}]*)\}\}|<(\/?)(b|i|u|mark|s)>|<br\s*\/?>/g)) {
      say(line.slice(at, found.index));
      at = found.index + found[0].length;
      const tag = found[3] as Tag | undefined;
      if (tag) {
        if (!found[2]) on.push(tag);
        else if (on.lastIndexOf(tag) >= 0) on.splice(on.lastIndexOf(tag), 1);
      } else if (found[1] === undefined) out.push({ type: "hardBreak" });
      else {
        const node = place(found[1]);
        if (node) out.push(node);
        else say(found[1]);
      }
    }
    say(line.slice(at));
    return out;
  };
  const block = (type: string, content: DocNode[], attrs: Record<string, unknown> = {}): DocNode => ({
    type,
    attrs: { ...attrs, id: id("b") },
    ...(content.length > 0 ? { content } : {}),
  });

  const sign = (who: string, label: string): DocNode | null => {
    const kind = SIGNERS.find((one) => one === who.trim().toUpperCase());
    // The person and their manager sign once; a second place would be refused.
    if (!kind || signers.length >= MAX_SIGNERS || (kind !== "GUEST" && signers.some((s) => s.kind === kind))) return null;
    const key = `s${prefix}${signers.length + 1}`;
    signers.push({ key, kind, userId: null, order: Math.max(0, ...signers.map((s) => s.order)) + 1, label: plain(label, NAME_MAX) || null });
    return block("signature", [], { signer: key });
  };

  const blocks: DocNode[] = [];
  const item = (type: "bulletList" | "orderedList", content: DocNode[], start: number) => {
    const one: DocNode = { type: "listItem", content: [{ type: "paragraph", ...(content.length > 0 ? { content } : {}) }] };
    const last = blocks.at(-1);
    if (last?.type === type) last.content?.push(one);
    else blocks.push(block(type, [one], type === "orderedList" && start !== 1 ? { start } : {}));
  };
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("```")) continue;
    const signing = /^\{\{\s*sign\s*:([^|{}]*)\|?([^{}]*)\}\}$/i.exec(line);
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const bullet = /^[-•*]\s+(.*)$/.exec(line);
    const numbered = /^(\d{1,3})[.)]\s+(.*)$/.exec(line);
    if (signing) {
      const node = sign(signing[1], signing[2]);
      if (node) blocks.push(node);
    } else if (/^-{3,}$/.test(line)) blocks.push(block("horizontalRule", []));
    else if (heading) blocks.push(block("heading", inline(heading[2]), { level: heading[1].length }));
    else if (bullet) item("bulletList", inline(bullet[1]), 1);
    else if (numbered) item("orderedList", inline(numbered[2]), Number(numbered[1]));
    else blocks.push(block("paragraph", inline(line)));
  }
  // Whoever the document is about types the details, once it is known who signs.
  const typist = (signers.find((s) => s.kind === "PERSON") ?? signers[0])?.key ?? null;
  for (const { node } of waiting) node.attrs = { ...node.attrs, signer: typist };
  return { blocks, signers };
};

const EDITABLE = new Set(["paragraph", "heading", "bulletList", "orderedList", "horizontalRule"]);

/** One block of a text as lines of markup, its non-text nodes put into `kept`; null for one the markup cannot hold. */
export const blockMarkup = (block: DocNode, kept: DocNode[]): string | null => {
  if (!EDITABLE.has(block.type)) return null;
  const inline = (nodes: DocNode[] = []): string =>
    nodes
      .map((node) => {
        if (node.type === "text") {
          const tags = (node.marks ?? []).flatMap((m) => tagOf(m.type) ?? []);
          return `${tags.map((tag) => `<${tag}>`).join("")}${escaped(node.text ?? "")}${[...tags].reverse().map((tag) => `</${tag}>`).join("")}`;
        }
        if (node.type === "hardBreak") return "<br>";
        if (node.type === "field") return `{{field:${String(node.attrs?.key ?? "")}}}`;
        kept.push(node);
        return `{{keep:${kept.length - 1}}}`;
      })
      .join("");
  if (block.type === "horizontalRule") return "---";
  if (block.type === "paragraph") return inline(block.content);
  if (block.type === "heading") return `${"#".repeat(Number(block.attrs?.level ?? 1))} ${inline(block.content)}`;
  const items = (block.content ?? []).map((one) => one.content ?? []);
  // A list inside a list has no line of its own here.
  if (items.some((content) => content.length !== 1 || content[0].type !== "paragraph")) return null;
  const start = Number(block.attrs?.start ?? 1);
  return items.map((content, i) => `${block.type === "bulletList" ? "-" : `${start + i}.`} ${inline(content[0].content)}`).join("\n");
};

const each = (nodes: DocNode[], visit: (node: DocNode) => void) => {
  for (const node of nodes) {
    visit(node);
    each(node.content ?? [], visit);
  }
};

export const plainText = (nodes: DocNode[]): string => {
  let text = "";
  each(nodes, (node) => {
    if (node.type === "text") text += node.text ?? "";
  });
  return text.trim();
};

/** What is left for the author to write, each once, in the order of the text. */
export const wordsToWrite = (nodes: DocNode[]): string[] => {
  const out: string[] = [];
  each(nodes, (node) => {
    const hint = node.type === "toWrite" ? String(node.attrs?.hint ?? "") : "";
    if (hint && !out.includes(hint)) out.push(hint);
  });
  return out;
};
