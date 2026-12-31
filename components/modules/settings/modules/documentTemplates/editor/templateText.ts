import { newBlockId, parseDoc, type DocNode } from "@/components/modules/hub/document";
import type { TemplateSigner } from "@/models/documentTemplates";

/** The nodes of a template's text that are not text. */
export const FIELD = "field";
export const FILL_IN = "fillIn";
export const SIGNATURE = "signature";
/** A line or dots an imported text left to fill in. */
export const BLANK = "blank";
/** Something only the author knows, to be written before publishing. */
export const TO_WRITE = "toWrite";
export const PAGE_BREAK = "pageBreak";

export const MAX_SIGNERS = 10;
const LAST_STEP = 20;

/** An empty paragraph under an empty title: the editor cannot hold a document with nothing in it. */
export const startingDoc = (body: string | null): DocNode => {
  const doc = parseDoc(body);
  if ((doc.content ?? []).length > 0) return doc;
  return {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 1, id: newBlockId() } },
      { type: "paragraph", attrs: { id: newBlockId() } },
    ],
  };
};

const walk = (node: DocNode, visit: (node: DocNode) => void) => {
  visit(node);
  for (const child of node.content ?? []) walk(child, visit);
};

/** The signers' keys in the order their places stand in the text. */
export const placedSigners = (doc: DocNode): string[] => {
  const out: string[] = [];
  walk(doc, (n) => {
    const key = n.type === SIGNATURE ? n.attrs?.signer : null;
    if (typeof key === "string" && !out.includes(key)) out.push(key);
  });
  return out;
};

export const usedFields = (doc: DocNode): string[] => {
  const out = new Set<string>();
  walk(doc, (n) => {
    if (n.type === FIELD && typeof n.attrs?.key === "string") out.add(n.attrs.key);
  });
  return [...out];
};

/** What is left for the author to write, each once. */
export const toWriteIn = (doc: DocNode): string[] => {
  const out = new Set<string>();
  walk(doc, (n) => {
    if (n.type === TO_WRITE && typeof n.attrs?.hint === "string") out.add(n.attrs.hint);
  });
  return [...out];
};

/** The steps closed up to 1, 2, 3…, whatever was taken out between them. */
export const closeUp = (signers: TemplateSigner[]): TemplateSigner[] => {
  const steps = [...new Set(signers.map((s) => s.order))].sort((a, b) => a - b);
  return signers.map((s) => ({ ...s, order: steps.indexOf(s.order) + 1 }));
};

const inOrder = (signers: TemplateSigner[]) => [...signers].sort((a, b) => a.order - b.order);

/** The signers whose place is in the text, by step: a place taken out takes its signer along, and Undo brings both back. */
export const signersInText = (known: TemplateSigner[], placed: string[]): TemplateSigner[] =>
  closeUp(inOrder(known.filter((s) => placed.includes(s.key))));

/** The step after everybody's. */
export const nextStep = (signers: TemplateSigner[]) => Math.min(LAST_STEP, Math.max(0, ...signers.map((s) => s.order)) + 1);

/**
 * A new signer nobody has said anything about: the person first, then their manager, then somebody to choose. The
 * first place is labelled for the employee and the second for the employer.
 */
export const suggestedSigner = (signers: TemplateSigner[], words: { employee: string; employer: string }, order = nextStep(signers)): TemplateSigner => {
  const kind = !signers.some((s) => s.kind === "PERSON") ? "PERSON" : !signers.some((s) => s.kind === "MANAGER") ? "MANAGER" : "USER";
  return {
    key: `s${newBlockId()}`,
    kind,
    userId: null,
    order,
    label: kind === "PERSON" ? words.employee : signers.length === 1 ? words.employer : null,
  };
};

/** Moves a signer to a step of their own or into another's; the step they leave closes up. */
export const moveSigner = (signers: TemplateSigner[], key: string, step: number): TemplateSigner[] =>
  closeUp(inOrder(signers.map((s) => (s.key === key ? { ...s, order: step } : s))));

/** "Together" puts the signer into the step before theirs, "After" into the one that follows it. */
export const signWhen = (signers: TemplateSigner[], key: string, when: "together" | "after"): TemplateSigner[] => {
  const signer = signers.find((s) => s.key === key);
  const before = previousSigner(signers, key);
  if (!signer || !before) return signers;
  if (when === "together") return signer.order === before.order ? signers : moveSigner(signers, key, before.order);
  if (signer.order !== before.order) return signers;
  // Everybody after this step moves on by one, and the signer takes the step that opens.
  return closeUp(inOrder(signers.map((s) => (s.key === key ? { ...s, order: before.order + 1 } : s.order > before.order ? { ...s, order: s.order + 1 } : s))));
};

/** Who a signer is set beside: the one before them in the order the signers stand. */
export const previousSigner = (signers: TemplateSigner[], key: string): TemplateSigner | null => {
  const ordered = inOrder(signers);
  const at = ordered.findIndex((s) => s.key === key);
  return at > 0 ? ordered[at - 1] : null;
};
