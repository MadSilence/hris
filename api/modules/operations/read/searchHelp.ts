import { searchHelp as searchHelpArticles } from "@/content/help";
import type { Operation } from "../operation";

type Args = { query: string };

/** For a phrasing the help index in the prompt does not match; an article is product documentation, so nobody is refused. */
export const searchHelp = {
  name: "search_help",
  description:
    "Searches noddo's help articles for how the product works and returns the best matches with their links. Use it for a \"how do I\" question the help index does not answer; it says nothing about the company's own data.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", maxLength: 200, description: "The question or a few words, in English." },
    },
    required: ["query"],
    additionalProperties: false,
  },
  handler: async ({ query }) => ({
    results: searchHelpArticles(query).map(({ slug, title, summary }) => ({ slug, title, summary, link: `/help/${slug}` })),
  }),
} satisfies Operation<Args>;
