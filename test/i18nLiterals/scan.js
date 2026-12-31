/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Finds words written into components rather than read from a catalogue (JSX text, text attributes and keys, strings
 * chosen in JSX); shared by the ratchet test and `npm run i18n:baseline`. Exempt with `i18n-exempt: <reason>` on the
 * line or the line above.
 */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..", "..");
const SCANNED = ["app", "components", "lib", "models", "api", "config", "server"];
/** Words for the assistant's model, not for a reader: they stay English. */
const FOR_THE_MODEL = /^api\/modules\/(assistant|operations|proposals|oauth)\//;

const TEXT_ATTRIBUTES = new Set([
  "label", "placeholder", "title", "description", "aria-label", "alt", "tooltip", "emptyText", "emptyMessage",
  "helperText", "hint", "subtitle", "heading", "confirmLabel", "cancelLabel", "text", "message", "caption",
  "header", "legend", "ariaLabel", "emptyState", "emptyTitle", "emptyDescription", "submitLabel", "actionLabel",
  "buttonLabel", "aria-description", "aria-roledescription", "aria-valuetext", "errorMessage", "error", "question", "note", "line",
  "body", "headline", "subheadline", "lead", "summary", "placeholderText", "noun",
]);

const looksLikeText = (raw) => {
  const s = raw.replace(/\s+/g, " ").trim();
  return (
    /[A-Za-z]{2,}/.test(s) &&
    /[a-z]/.test(s) &&
    !/^[a-z0-9_.:/#?=&-]+$/.test(s) && // a key, a path, a slug
    !/^[A-Z0-9_]+$/.test(s) && // an enum value
    !/^(https?:|mailto:|\/|#|\.|@|data:)/.test(s) &&
    !/^[a-z][a-zA-Z0-9]*$/.test(s) && // an identifier
    !/(^|\s)(flex|grid|block|inline|hidden|px-|py-|p-|m[trblxy]?-|text-|bg-|w-|h-|min-|max-|rounded|border|gap-|items-|justify-|shadow|overflow|absolute|relative|truncate)/.test(s)
  );
};

const exempt = (sourceFile, node) => {
  const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  const lines = sourceFile.text.split("\n");
  return [lines[line], lines[line - 1]].some((l) => l !== undefined && l.includes("i18n-exempt"));
};

/** Calls whose first argument is a sentence for the reader. */
const SAYING_CALL = /^(toast(\.(success|error|info|warning|message))?|setError|setErrorMessage|window\.confirm|confirm|alert)$/;

/** A sentence, not a word: a returned `"Admin"` may be a value, `"Pick a file first"` is not. */
const looksLikeSentence = (raw) => looksLikeText(raw) && /^[A-Z][a-z']*( [a-z0-9'’]|$)/.test(raw.trim()) && /\s/.test(raw.trim());

/** Chosen for a `return`, straight or through `? :` and `??`. */
const isReturned = (node) => {
  for (let p = node.parent, child = node; p; child = p, p = p.parent) {
    if (ts.isReturnStatement(p)) return true;
    if (ts.isArrowFunction(p)) return p.body === child;
    const passes = ts.isParenthesizedExpression(p) || (ts.isConditionalExpression(p) && p.condition !== child)
      || (ts.isBinaryExpression(p) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(p.operatorToken.kind));
    if (!passes) return false;
  }
  return false;
};

const inJsxExpression = (node) => {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isJsxExpression(p)) return true;
    if (ts.isJsxAttribute(p) || ts.isCallExpression(p) || ts.isBlock(p) || ts.isPropertyAssignment(p)) return false;
  }
  return false;
};

/** Literal texts of one file: `[{ line, text }]`. */
const scanFile = (absolute) => {
  const text = fs.readFileSync(absolute, "utf8");
  const tsx = absolute.endsWith(".tsx");
  const sf = ts.createSourceFile(absolute, text, ts.ScriptTarget.Latest, true, tsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found = [];
  const add = (node, value) => {
    if (!looksLikeText(value) || exempt(sf, node)) return;
    found.push({ line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, text: value.replace(/\s+/g, " ").trim() });
  };
  const isString = (n) => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n));

  const visit = (node) => {
    if (ts.isJsxText(node)) {
      add(node, node.text);
    } else if (ts.isJsxAttribute(node) && node.initializer && TEXT_ATTRIBUTES.has(node.name.getText(sf))) {
      const init = node.initializer;
      if (ts.isStringLiteral(init)) add(init, init.text);
      else if (ts.isJsxExpression(init) && isString(init.expression)) add(init.expression, init.expression.text);
    } else if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
      TEXT_ATTRIBUTES.has(node.name.text) &&
      isString(node.initializer)
    ) {
      add(node.initializer, node.initializer.text);
    } else if (isString(node) && inJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
      add(node, node.text);
    } else if (ts.isTemplateExpression(node) && inJsxExpression(node)) {
      const literal = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(" ");
      add(node, literal);
    } else if (ts.isCallExpression(node) && SAYING_CALL.test(node.expression.getText(sf)) && node.arguments.length > 0) {
      const [said] = node.arguments;
      if (isString(said)) add(said, said.text);
      else if (ts.isTemplateExpression(said)) add(said, [said.head.text, ...said.templateSpans.map((s) => s.literal.text)].join(" "));
    } else if (isString(node) && isReturned(node) && looksLikeSentence(node.text)) {
      add(node, node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
};

const sourceFiles = () => {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "__tests__") walk(full);
      } else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec|stories)\.tsx?$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
        out.push(full);
      }
    }
  };
  for (const dir of SCANNED) if (fs.existsSync(path.join(ROOT, dir))) walk(path.join(ROOT, dir));
  return out.filter((file) => !FOR_THE_MODEL.test(path.relative(ROOT, file).split(path.sep).join("/")));
};

/** `{ "components/…/X.tsx": count }` for every file that still has literal text, sorted by path. */
const countLiterals = () => {
  const counts = {};
  for (const file of sourceFiles()) {
    const n = scanFile(file).length;
    if (n > 0) counts[path.relative(ROOT, file).split(path.sep).join("/")] = n;
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
};

const BASELINE = path.join(__dirname, "baseline.json");

module.exports = { ROOT, BASELINE, scanFile, countLiterals, looksLikeText };

if (require.main === module) {
  const counts = countLiterals();
  fs.writeFileSync(BASELINE, JSON.stringify(counts, null, 2) + "\n");
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`i18n baseline: ${total} literal texts in ${Object.keys(counts).length} files → ${path.relative(ROOT, BASELINE)}`);
}
