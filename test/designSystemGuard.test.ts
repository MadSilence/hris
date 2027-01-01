import fs from "fs";
import path from "path";

/*
 * The design system's fence. `styles/globals.css` switches Tailwind's defaults off, so an old class silently produces
 * no CSS. This fails on anything outside noddo: an old palette or scale class, a raw HEX in a component, an icon from
 * another set, the old product name. A legitimate exception names its files, with the reason beside them.
 */

const ROOT = path.resolve(__dirname, "..");
const SCANNED = ["app", "components", "lib", "models", "config", "api", "server", "test"];
const THIS_FILE = path.relative(ROOT, __filename).split(path.sep).join("/");

const sources = (): { file: string; text: string }[] => {
  const out: { file: string; text: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(tsx?|css)$/.test(entry.name)) {
        const file = path.relative(ROOT, full).split(path.sep).join("/");
        if (file !== THIS_FILE) out.push({ file, text: withoutComments(fs.readFileSync(full, "utf8")) });
      }
    }
  };
  for (const dir of SCANNED) {
    if (fs.existsSync(path.join(ROOT, dir))) walk(path.join(ROOT, dir));
  }
  return out;
};

/*
 * Comments are prose — "rounded corners", "uppercase labels" — and are blanked before matching. Line breaks
 * are kept so the reported line numbers stay right. A `//` right after a colon is a URL, not a comment.
 */
const withoutComments = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(/(?<![:"'])\/\/[^\n]*/g, (comment) => " ".repeat(comment.length));

type Rule = {
  name: string;
  pattern: RegExp;
  /** Files where the pattern is legitimate, each with its reason in a comment. */
  allow?: RegExp[];
};

// A class position: start of a string or a space, after any variants (`hover:`, `data-[state=open]:`, `!`).
const CLASS = String.raw`(?<=["'\`\s{(]|^)(?:[\w\-\[\]=&>*@.:/()!]*:)?!?`;

const OLD_PALETTE =
  "brown|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|success|danger|warning|info";

const COLOR_UTILITIES = "bg|text|border(?:-[trblxy])?|ring|ring-offset|divide|outline|fill|stroke|from|via|to|decoration|caret|accent|shadow|placeholder";

const RULES: Rule[] = [
  {
    name: "a colour from the old palette (brown, Tailwind's named colours, the old status scales)",
    pattern: new RegExp(`${CLASS}(?:${COLOR_UTILITIES})-(?:${OLD_PALETTE})-\\d{2,3}(?:/\\d+)?(?![\\w-])`, "g"),
  },
  {
    name: "white or black instead of a surface or text role",
    pattern: new RegExp(`${CLASS}(?:${COLOR_UTILITIES})-(?:white|black)(?:/\\d+)?(?![\\w-])`, "g"),
  },
  {
    name: "a shadcn colour name (the system's roles are primary, tertiary, card, accent, danger…)",
    pattern: new RegExp(
      `${CLASS}(?:bg|text|border(?:-[trblxy])?|ring|divide|outline|fill|stroke|decoration|placeholder)-(?:foreground|background|muted|muted-foreground|primary-foreground|secondary-foreground|accent-foreground|destructive|destructive-foreground|popover|popover-foreground|card-foreground|input|input-background|ring|sidebar-foreground|sidebar-accent|sidebar-primary)(?:/\\d+)?(?![\\w-])`,
      "g",
    ),
  },
  {
    name: "a Tailwind type size instead of a role (text-body, text-label, text-hint, text-section-title…)",
    pattern: new RegExp(`${CLASS}text-(?:xs|sm|base|md|lg|xl|[2-9]xl|\\[\\d+(?:\\.\\d+)?(?:px|rem|em)\\])(?![\\w-])`, "g"),
  },
  {
    name: "a weight or style the system forbids (700+, light, italics, all caps, tracking)",
    pattern: new RegExp(
      `${CLASS}(?:font-(?:thin|extralight|light|bold|extrabold|black)|italic|uppercase|tracking-(?:tighter|tight|wide|wider|widest|normal))(?![\\w-])`,
      "g",
    ),
    // The word is the name of the mark: a printed contract may need italics, the interface has none.
    allow: [/^components\/modules\/settings\/modules\/documentTemplates\/editor\/TextTools\.tsx$/, /^api\/modules\/assistant\/templates\/markup\.ts$/],
  },
  {
    name: "a Tailwind radius instead of a role (rounded-tag, -control, -popover, -card, -panel, -pill)",
    pattern: new RegExp(`${CLASS}rounded(?:-[trblse]{1,2})?(?:-(?:xs|sm|md|lg|xl|2xl|3xl|full|\\[[^\\]]+\\]))?(?![\\w-])`, "g"),
    // The small corner of the row checkbox (the one radius exception) is `rounded-glyph`, a token.
  },
  {
    name: "a Tailwind shadow instead of a level (shadow-card, -raised, -popover, -dialog, -drag)",
    pattern: new RegExp(`${CLASS}shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|inner|\\[[^\\]]+\\]))?(?![\\w:-])`, "g"),
    // Reads the names after `shadow` from the stylesheet.
    allow: [/^lib\/cn\.test\.ts$/],
  },
  {
    name: "a spinner, a pulse or the old animation plugin (loaders are one nodding ring; skeletons shimmer)",
    pattern: new RegExp(
      `${CLASS}(?:animate-(?:spin|pulse|ping|bounce|in|out|accordion-up|accordion-down)|(?:fade|zoom|slide)-(?:in|out)(?:-[\\w-]+)?)(?![\\w-])`,
      "g",
    ),
  },
  {
    name: "a raw HEX colour in a component (components read role tokens)",
    pattern: /(?<![\w&])#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![\w-])/g,
    allow: [
      // The noddo logo is the one thing that hard-codes Wine and Rose.
      /^components\/brand\//,
      // The accent derivation works on HEX values by definition, and its tests feed it some.
      /^lib\/theme\/accent(\.test)?\.ts$/,
      // An email's ring row is a picture baked in a company's HEX: mail apps read no tokens.
      /^lib\/theme\/emailRings(\.test)?\.ts$/,
      // A company's custom colour is typed and validated as a HEX, and read on the server as one.
      /^components\/modules\/settings\/modules\/general\/companyAppearance\//,
      /^components\/providers\/WorkspaceAccent\//,
      // A form's colour is stored as one of eleven HEX values, and the server checks the same list.
      /^models\/forms\/index\.ts$/,
      // The product's icons and manifest draw the noddo mark, which is Wine and Rose by definition.
      /^app\/(manifest|apple-icon)\.tsx?$/,
    ],
  },
  {
    name: "a CSS variable of the old theme (--brown-*, --color-text-*, the shadcn names)",
    pattern: /var\(--(?:brown-\d+|color-(?:text|bg|border|fg)-[\w-]+|muted|accent-foreground|primary-foreground|theme-primary|sidebar-(?:badge|item)-[\w-]+|danger-\d+|success-\d+|warning-\d+|info-\d+)\)/g,
  },
  {
    name: "an icon from another set (Hugeicons only)",
    pattern: /from ["'](?:lucide-react|@radix-ui\/react-icons|react-icons[\w/-]*|@heroicons\/[\w/-]+)["']|from ["']@\/public\/icons\//g,
  },
  {
    name: "the old product name",
    pattern: /SixSoftware|Six Software|sixsoftware/g,
  },
  {
    name: "a hand-painted status panel (an inline message is InlineAlert, a page's state is Banner)",
    pattern: /rounded-(?:control|tag|card) border border-status-(?:declined|pending|approved|info)-border/g,
  },
  {
    name: "a hand-made error line (a field's error is FieldError, a form's refusal is FormError)",
    pattern: /<p\b[^>]*\btext-danger-text\b/g,
    allow: [/^components\/desact\/field-error\.tsx$/],
  },
  {
    name: "a colour written as numbers (components read role tokens)",
    pattern: /\brgba?\(/g,
    // A picture is drawn on a canvas, which reads no classes; the numbers stand in for a missing token.
    allow: [/^components\/modules\/reports\/window\/pictureExport\.ts$/, /\.test\.tsx?$/, /^test\//],
  },
  {
    name: "a type size in a style (a size is a role: text-body, text-label…)",
    pattern: /\bfontSize:/g,
    allow: [
      // The month view's cells are smaller than the smallest role.
      /^components\/modules\/calendar\/components\/CompanyCalendarBoard\/CompanyCalendarBoard\.tsx$/,
      // Text drawn in a chart is measured in its picture's own units.
      /^components\/modules\/salary\/lib\/chartAxis\.ts$/,
      // A mark on a page grows with the page.
      /^components\/ui\/PdfViewer\/PdfViewer\.tsx$/,
    ],
  },
  {
    name: "a line height written as a number (a type role carries its own)",
    pattern: new RegExp(`${CLASS}leading-\\[[^\\]]+\\]`, "g"),
    // Rows drawn to a fixed height before the rule. The list only gets shorter.
    allow: [
      "automations/editor/canvas/ConnectorEdge", "automations/settings/tokens/TokenTextField", "documentSendings/components/SendingTableRow",
      "documents/components/DocumentsSection/SigningView", "documents/components/DocumentsSection/sectionPieces", "home/components/WidgetCard",
      "home/edit/EditHome", "home/widgets/ThisWeekWidget", "home/widgets/TimeOffWidget", "home/widgets/report/ReportCatalogRow",
      "home/widgets/report/ReportWidget", "notes/view/NoteBodyView", "settings/components/SettingsContainer/SettingsContainer",
      "waiting/components/DecisionCard",
    ].map((file) => new RegExp(`^components/modules/${file}\\.tsx$`)),
  },
  {
    name: "a layer of its own (a number between the layers puts a thing over a dialog, or under one)",
    pattern: new RegExp(`${CLASS}z-\\[[^\\]]+\\]`, "g"),
    allow: [
      // Over the shell and the dialogs, by design.
      /^app\/\(app\)\/AppShell\.tsx$/, /^components\/desact\/beside-dialogs\.tsx$/, /^components\/modules\/hints\/host\/HintHost\.tsx$/,
      // Inside one board: its bars, its sticky names, its canvas.
      /^components\/modules\/automations\/editor\/canvas\/AutomationCanvas\.tsx$/,
      /^components\/modules\/calendar\/components\/CompanyCalendar(?:Board|GroupedRows)\/\w+\.tsx$/,
      /^components\/modules\/lifecycle\/shared\/phaseGrid\/PhaseGrid\.tsx$/,
    ],
  },
  {
    name: "a placeholder in the disabled colour (it is read, so it is tertiary)",
    pattern: /placeholder:text-disabled/g,
  },
  {
    name: "a list joined by its own rules (\"A, B and C\" is listInSentence, so every list has the same commas)",
    pattern: /Intl\.ListFormat/g,
    allow: [
      /^lib\/listInSentence\.ts$/,
      // "A, B, C" with no word before the last one.
      /^components\/modules\/organization\/modules\/profile\/components\/UserDataHeader\/modals\/DeleteProfileModal\/DeleteProfileModal\.tsx$/,
      /^components\/modules\/publicHolidays\/CalendarsTab\/NoCalendars\.tsx$/,
      /^components\/modules\/publicHolidays\/WhoGetsWhat\/SwitchWayDialog\.tsx$/,
      /^components\/modules\/settings\/modules\/time\/timeOff\/timeOffPolicies\/components\/PolicyDetailContainer\/NotLiveYet\.tsx$/,
      /^components\/modules\/waiting\/hooks\/useChangeLine\.ts$/,
    ],
  },
  {
    name: "three dots in a string (an ellipsis is one character, and waiting is a nodding ring)",
    pattern: /["'`>][^"'`<>\n]*[A-Za-z]\.\.\.["'`<]/g,
  },
];

/** The exceptions that no longer excuse anything: one left behind would let the next offence through. */
const unneeded = (rule: Rule, files: { file: string; text: string }[]): RegExp[] =>
  (rule.allow ?? []).filter((allowed) => !files.some(({ file, text }) => allowed.test(file) && text.search(rule.pattern) >= 0));

describe("the noddo design system", () => {
  const files = sources();

  it("excuses only files that still need it", () => {
    expect(RULES.flatMap((rule) => unneeded(rule, files).map((allowed) => `${rule.name}: ${allowed}`))).toEqual([]);
  });

  it("can tell an exception nobody needs", () => {
    const rule: Rule = { name: "", pattern: /red/g, allow: [/^a\.ts$/, /^b\.ts$/] };
    expect(unneeded(rule, [{ file: "a.ts", text: "red" }, { file: "b.ts", text: "blue" }])).toEqual([/^b\.ts$/]);
  });

  it.each(RULES.map((rule) => [rule.name, rule] as const))("has no %s", (_name, rule) => {
    const found: string[] = [];
    for (const { file, text } of files) {
      if (rule.allow?.some((allowed) => allowed.test(file))) continue;
      for (const match of text.matchAll(rule.pattern)) {
        const line = text.slice(0, match.index).split("\n").length;
        found.push(`${file}:${line}  ${match[0].trim()}`);
      }
    }
    if (found.length > 0) {
      throw new Error(`${found.length} found:\n${found.slice(0, 400).join("\n")}${found.length > 400 ? "\n…" : ""}`);
    }
  });
});

/** The classes of each `<Button …>`, whatever its attributes hold: `>` in an arrow function does not end the tag. */
const buttonClasses = (text: string): { index: number; classes: string }[] => {
  const out: { index: number; classes: string }[] = [];
  for (const { index } of text.matchAll(/<Button(?=[\s>])/g)) {
    let depth = 0;
    let quote = "";
    let classes = "";
    let from = -1;
    for (let at = index + "<Button".length; at < text.length; at += 1) {
      const char = text[at];
      if (from < 0 && depth === 0 && !quote && text.startsWith("className=", at)) from = at;
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'" || char === "`") quote = char;
      else if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
      else if (depth === 0 && char === ">") break;
      else continue;
      if (from >= 0 && depth === 0 && !quote) {
        classes = text.slice(from, at + 1);
        from = -1;
      }
    }
    out.push({ index, classes });
  }
  return out;
};

const ownHeight = (classes: string) => /(?<=["'`\s])!?(?:h|size)-(?:\d+(?:\.5)?|\[[^\]]+\])(?=["'`\s])/.exec(classes)?.[0];

describe("a button's height is its size prop (sm 32, md 36, lg 44)", () => {
  it("reads the tag past an arrow function and an icon inside it", () => {
    const [button] = buttonClasses(`<Button onClick={() => a > b} className={cn("h-7 px-2", on && "x")}><Icon className="size-4" /></Button>`);
    expect(ownHeight(button.classes)).toBe("h-7");
    expect(ownHeight(buttonClasses(`<Button type="button"><Icon className="size-4" /></Button>`)[0].classes)).toBeUndefined();
  });

  it("no class sets one", () => {
    const found = sources().filter(({ file }) => file.endsWith(".tsx")).flatMap(({ file, text }) =>
      buttonClasses(text).flatMap(({ index, classes }) => {
        const own = ownHeight(classes);
        return own ? [`${file}:${text.slice(0, index).split("\n").length}  ${own}`] : [];
      }),
    );
    expect(found).toEqual([]);
  });
});

describe("custom variants", () => {
  /** The one-line form `@custom-variant x (@media a, b)` splits at the comma, so the second query matches nothing. */
  it("write a media list in the block form", () => {
    const css = fs.readFileSync(path.join(ROOT, "styles", "globals.css"), "utf8");
    const oneLine = css.split("\n").filter((line) => /^@custom-variant [\w-]+ \(@media [^;]*,[^;]*\);/.test(line.trim()));
    expect(oneLine).toEqual([]);
  });
});

describe("the theme's own names", () => {
  /** The theme block is `reference`: its names make classes and never reach the browser, so `var()` on one is empty. */
  it("are used as classes, never read as variables", () => {
    const css = withoutComments(fs.readFileSync(path.join(ROOT, "styles", "globals.css"), "utf8"));
    const start = css.indexOf("@theme inline reference");
    const theme = css.slice(start, css.indexOf("\n}", start));
    const others = [css.replace(theme, "")];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (full.endsWith(".css") && entry.name !== "globals.css") others.push(fs.readFileSync(full, "utf8"));
      }
    };
    walk(path.join(ROOT, "styles"));
    const declared = (text: string) => [...text.matchAll(/(?<=[\s;{])(--[\w-]+)\s*:/g)].map(([, name]) => name);
    const real = new Set(others.flatMap(declared));
    const names = new Set(declared(theme).filter((name) => !real.has(name)));
    expect(names.has("--radius-report")).toBe(true);

    const found = [{ file: "styles/globals.css", text: css.replace(theme, "") }, ...sources()].flatMap(({ file, text }) =>
      [...text.matchAll(/(?:-\(|var\()(--[\w-]+)/g)].filter(([, name]) => names.has(name)).map(([, name]) => `${file}  ${name}`),
    );
    expect(found).toEqual([]);
  });
});
