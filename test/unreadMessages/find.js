/**
 * Catalogue keys nothing in the application reads. A key counts as read when some string in the source, or some
 * template with its `${…}` standing for any one word, is the key's end and the part before it is a namespace somebody
 * opens (`useTranslations("a.b")`) or nothing. That errs on the side of "read": a word written for another reason keeps
 * its key, and a key chosen from the server's words is named in OPEN.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..", "..");
const SOURCES = ["app", "components", "lib", "models", "api", "config", "server", "i18n"];
const MESSAGES = path.join(ROOT, "messages", "en");

/** Read by a word the server sends, so no string in the source names them. */
const OPEN = [/^errors\./];

const flatten = (tree, prefix = "") =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [`${prefix}${key}`] : flatten(value, `${prefix}${key}.`));

const allKeys = () =>
  fs.readdirSync(MESSAGES).filter((file) => file.endsWith(".json")).flatMap((file) =>
    flatten(JSON.parse(fs.readFileSync(path.join(MESSAGES, file), "utf8")), `${file.slice(0, -5)}.`));

const sourceFiles = () => {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec|stories|d)\.tsx?$/.test(entry.name)) out.push(full);
    }
  };
  for (const dir of SOURCES) if (fs.existsSync(path.join(ROOT, dir))) walk(path.join(ROOT, dir));
  return out;
};

const WORD = /^[\w-]+(\.[\w-]+)*$/;
const HOLE = "\u0000";
const OPENS = /^(useTranslations|getTranslations|createTranslator)$/;

/** @returns {{ words: Set<string>, shapes: Set<string>, opened: Set<string> }} */
const readSource = (texts) => {
  const words = new Set();
  const shapes = new Set();
  const opened = new Set([""]);
  for (const [name, text] of texts) {
    const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, name.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node) => {
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && WORD.test(node.text)) words.add(node.text);
      // `{ APPROVED: … }` and `leave: …`: a record's own key is often the catalogue's.
      if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) words.add(node.name.text);
      if (ts.isTemplateExpression(node)) {
        shapes.add([node.head.text, ...node.templateSpans.map((span) => HOLE + span.literal.text)].join(""));
      }
      // `"kind." + kind`
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken && ts.isStringLiteral(node.left)) {
        shapes.add(node.left.text + HOLE);
      }
      if (ts.isCallExpression(node) && OPENS.test(node.expression.getText(source))) {
        const [argument] = node.arguments;
        const visitNamespace = (inner) => {
          if (ts.isStringLiteral(inner)) opened.add(inner.text);
          ts.forEachChild(inner, visitNamespace);
        };
        if (argument) visitNamespace(argument);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return { words, shapes, opened };
};

const unreadKeys = (keys, texts) => {
  const { words, shapes, opened } = readSource(texts);
  const patterns = [...shapes]
    .filter((shape) => /^[\w.\-\u0000]+$/.test(shape) && /[a-zA-Z]/.test(shape.replace(/\u0000/g, "")))
    .map((shape) => new RegExp(`^${shape.split(HOLE).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+")}$`));
  return keys.filter((key) => {
    if (OPEN.some((open) => open.test(key))) return false;
    const parts = key.split(".");
    for (let at = 0; at < parts.length; at += 1) {
      if (!opened.has(parts.slice(0, at).join("."))) continue;
      const rest = parts.slice(at).join(".");
      if (words.has(rest) || patterns.some((pattern) => pattern.test(rest))) return false;
      // `t.raw("steps")` hands over everything under it.
      for (let end = at + 1; end < parts.length; end += 1) {
        const above = parts.slice(at, end).join(".");
        if (above.includes(".") && words.has(above)) return false;
      }
    }
    return true;
  });
};

const unread = () => unreadKeys(allKeys(), sourceFiles().map((file) => [file, fs.readFileSync(file, "utf8")]));

module.exports = { unread, unreadKeys };

if (require.main === module) console.log(unread().join("\n"));
