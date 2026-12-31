import { hrisApiHubService } from "@/api/modules/hub/services";
import type { Operation } from "../operation";
import { hubText } from "./hubText";
import { hubLink } from "./searchHub";

type Args = { id: string; kind: "PAGE" | "POST" };

/** A long page is cut for a model, which is told so rather than left to think it read the whole. */
const TEXT_LIMIT = 20_000;

const words = (body: string) => {
  const text = hubText(body);
  return text.length > TEXT_LIMIT ? { text: text.slice(0, TEXT_LIMIT), cutShort: true } : { text };
};

export const readHubPage: Operation<Args> = {
  name: "read_hub_page",
  description:
    "Returns one handbook page or news post of the company in full, by its id and kind from search_hub. Answer from its text and link the page. For a page that asks to be read and agreed to, it also says whether the person still has to, and by when.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { id: { type: "string", format: "uuid" }, kind: { type: "string", enum: ["PAGE", "POST"] } },
    required: ["id", "kind"],
    additionalProperties: false,
  },
  handler: async ({ id, kind }) => {
    if (kind === "POST") {
      const post = await hrisApiHubService.post(id);
      return { title: post.title, publishedAt: post.publishedAt, author: post.author?.name ?? null, link: hubLink(kind, id), ...words(post.body) };
    }
    const page = await hrisApiHubService.page(id);
    return {
      title: page.title,
      section: page.sectionName,
      updatedAt: page.updatedAt,
      owner: page.owner?.name ?? null,
      ...(page.request ? { toAgree: { dueOn: page.request.dueOn, overdue: page.request.overdue } } : {}),
      ...(page.agreement ? { agreedAt: page.agreement.agreedAt } : {}),
      link: hubLink(kind, id),
      ...words(page.body),
    };
  },
};
