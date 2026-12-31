import { hrisApiHubService } from "@/api/modules/hub/services";
import { cutPage, type Operation } from "../operation";

export const hubLink = (kind: "PAGE" | "POST", id: string) => (kind === "PAGE" ? `/hub/handbook/${id}` : `/hub/news/${id}`);

/** The company's own handbook and news, as far as the reader is in their audience. */
export const searchHub: Operation<{ query: string }> = {
  name: "search_hub",
  description:
    "Searches the company's own handbook pages and news — its rules, policies, guides and announcements — and returns the matches the person may read, each with its link. Use it for a question about how this company does something (\"what is our remote work rule?\"), then read_hub_page for the text. How noddo itself works is search_help. Search with one or two words that would stand in the page, in the company's language; try another word before saying there is nothing.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { query: { type: "string", maxLength: 200, description: "One or two words." } },
    required: ["query"],
    additionalProperties: false,
  },
  handler: async ({ query }) => {
    const { pages, posts, more } = await hrisApiHubService.search(query, false);
    return cutPage([
      ...pages.map((p) => ({ kind: "PAGE", id: p.id, title: p.title, section: p.context, link: hubLink("PAGE", p.id) })),
      ...posts.map((p) => ({ kind: "POST", id: p.id, title: p.title, link: hubLink("POST", p.id) })),
    ], more);
  },
};
