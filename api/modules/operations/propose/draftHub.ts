import { hrisApiHubService } from "@/api/modules/hub/services";
import type { InputSchema, Operation, OperationError } from "../operation";

export const HUB_BLOCKS = ["HEADING", "PARAGRAPH", "BULLETS", "NUMBERS"] as const;

/** One simple block: a heading or a paragraph is one item, a list its lines. */
export type HubDraftBlock = { type: (typeof HUB_BLOCKS)[number]; items: string[] };

/** A post or a handbook page as the chat drafts it: words and simple blocks, never the hub's stored document. */
export type HubDraftCard =
  | { kind: "POST"; title: string; blocks: HubDraftBlock[] }
  | { kind: "PAGE"; title: string; blocks: HubDraftBlock[]; sectionId: string; sectionName: string };

type BlockArgs = { type: string; text?: string; items?: string[] };
type DraftPostArgs = { title: string; blocks: BlockArgs[] };
type DraftPageArgs = DraftPostArgs & { sectionId?: string };

const TITLE_MAX = 200;
const TEXT_MAX = 2000;
const MAX_BLOCKS = 60;
const MAX_ITEMS = 30;

const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });
const clean = (text: string) => text.replace(/\s+/g, " ").trim();

const written = (args: DraftPostArgs): { title: string; blocks: HubDraftBlock[] } | OperationError => {
  const title = clean(args.title);
  if (!title) return refused("It needs a title.");
  const blocks = args.blocks.flatMap(({ type, text, items }): HubDraftBlock[] => {
    const isList = type === "BULLETS" || type === "NUMBERS";
    const words = (isList ? (items?.length ? items : [text ?? ""]) : [text ?? items?.join(" ") ?? ""]).map(clean).filter(Boolean);
    return words.length > 0 ? [{ type: type as HubDraftBlock["type"], items: words }] : [];
  });
  return blocks.length > 0 ? { title, blocks } : refused("It needs some text: at least one block with words.");
};

const isBlock = (value: unknown): value is HubDraftBlock => {
  const block = value as Partial<HubDraftBlock> | null;
  return !!block && (HUB_BLOCKS as readonly string[]).includes(block.type ?? "") && Array.isArray(block.items);
};

/** A post or a page a draft tool returned: drawn as its card, stored nowhere until the person opens or saves it. */
export const hubDraftOf = (value: unknown): HubDraftCard | null => {
  if (typeof value !== "object" || value === null || !("hub" in value)) return null;
  const hub = (value as { hub?: Partial<Omit<Extract<HubDraftCard, { kind: "PAGE" }>, "kind">> & { kind?: HubDraftCard["kind"] } }).hub;
  if (!hub || typeof hub.title !== "string" || !Array.isArray(hub.blocks)) return null;
  const { title } = hub;
  const blocks = hub.blocks.filter(isBlock);
  if (hub.kind === "POST") return { kind: "POST", title, blocks };
  return hub.kind === "PAGE" && hub.sectionId ? { kind: "PAGE", title, blocks, sectionId: hub.sectionId, sectionName: hub.sectionName ?? "" } : null;
};

const properties: InputSchema["properties"] = {
  title: { type: "string", maxLength: TITLE_MAX },
  blocks: {
    type: "array",
    maxItems: MAX_BLOCKS,
    items: {
      type: "object",
      properties: {
        type: { type: "string", enum: HUB_BLOCKS },
        text: { type: "string", maxLength: TEXT_MAX, description: "HEADING and PARAGRAPH: plain words, no markdown." },
        items: { type: "array", maxItems: MAX_ITEMS, items: { type: "string", maxLength: TEXT_MAX }, description: "BULLETS and NUMBERS." },
      },
      required: ["type"],
      additionalProperties: false,
    },
  },
};

export const draftHubPost: Operation<DraftPostArgs> = {
  name: "draft_hub_post",
  description:
    "Drafts a news post for the company hub from what the person said or attached. Shown as a card the person opens in the post editor; nothing is saved or published. Write in the person's language, only facts they gave.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: { type: "object", properties, required: ["title", "blocks"], additionalProperties: false },
  handler: async (args) => {
    const draft = written(args);
    if ("error" in draft) return draft;
    // Whoever may not post is refused here, before a card offers an editor they cannot open.
    await hrisApiHubService.managePosts("DRAFT", null);
    const hub: HubDraftCard = { kind: "POST", ...draft };
    return { hub, note: "Shown to the person as a card. Nothing is saved or published: they do that in the post editor." };
  },
};

export const draftHubPage: Operation<DraftPageArgs> = {
  name: "draft_hub_page",
  description:
    "Drafts a handbook page for the company hub from what the person said or attached. Shown as a card the person opens in the page editor, as an unpublished draft. Leave sectionId out unless they named a section; the answer lists the sections when one must be picked. Write in the person's language, only facts they gave.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { ...properties, sectionId: { type: "string", format: "uuid" } },
    required: ["title", "blocks"],
    additionalProperties: false,
  },
  handler: async ({ sectionId, ...args }) => {
    const draft = written(args);
    if ("error" in draft) return draft;
    const { sections } = await hrisApiHubService.pageTree();
    if (sections.length === 0) {
      return refused("The handbook has no section yet, and a page lives in one. The person adds a section on the hub's Handbook page (/hub/handbook) first.");
    }
    const section = sectionId ? sections.find((s) => s.id === sectionId) : sections.length === 1 ? sections[0] : undefined;
    if (!section) {
      return refused(`Ask which section it goes to, then call again with its sectionId: ${sections.map((s) => `“${s.name}” (${s.id})`).join(", ")}.`);
    }
    const hub: HubDraftCard = { kind: "PAGE", ...draft, sectionId: section.id, sectionName: section.name };
    return { hub, note: "Shown to the person as a card. Opening it makes an unpublished page; only they publish it, in the page editor." };
  },
};
