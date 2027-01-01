import type { CompanyBackground } from "./CompanyAppearance";

/** Whose look a login screen paints on its pane. */
export type AuthBrand =
  | { kind: "noddo" }
  | {
      kind: "company";
      name: string;
      logoUrl?: string | null;
      /** The company's background from Appearance: its colour (the default) or Light. */
      background?: CompanyBackground;
      /** The logo's colours: on a Light pane the nodding rings take them when there are several. */
      logoColors?: string[];
    };
