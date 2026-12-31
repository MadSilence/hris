import { helpArticle } from "@/content/help";
import type { Operation, OperationError } from "../operation";

type Args = { slug: string };

/** One article in full, so an answer can follow it and link to it rather than paraphrase from memory. */
export const readHelpArticle = {
  name: "read_help_article",
  description:
    "Returns one help article in full, as Markdown, by its slug from the help index or search_help. Link the article in the answer.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      slug: { type: "string", maxLength: 80, description: "The article's slug, e.g. request-time-off." },
    },
    required: ["slug"],
    additionalProperties: false,
  },
  handler: async ({ slug }) => {
    const article = helpArticle(slug);
    if (!article) {
      const missing: OperationError = {
        error: { code: "UNKNOWN_ARTICLE", message: `There is no help article "${slug}".` },
      };
      return missing;
    }
    const { title, summary, body } = article;
    return { slug, title, summary, link: `/help/${slug}`, body };
  },
} satisfies Operation<Args>;
