export type HelpAudience = "employee" | "manager" | "admin";

/** One article of the in-app help, as `scripts/help-index.mjs` reads it from its Markdown file. */
export type HelpArticle = {
  /** Stable: links, `helpSlug` props and the assistant's citations name an article by it. */
  slug: string;
  title: string;
  summary: string;
  /** For ordering and wording only — every signed-in person may read every article. */
  audience: readonly HelpAudience[];
  /** App paths where the article is offered as help for the page; `*` stands for one segment. */
  routes: readonly string[];
  keywords: readonly string[];
  updated: string;
  /** The folder the article lives in. */
  area: string;
  headings: readonly string[];
  /** Markdown without the front matter. */
  body: string;
};

export type HelpIndexEntry = Omit<HelpArticle, "body">;
