/**
 * Catalogue keys nothing in the application reads. A key counts as read when one file both has its translator — opens
 * its namespace (`useTranslations("a.b")`) or is handed it by type — and writes the rest of the key, as a string, as a
 * template with its `${…}` standing for any words, or, where the file translates a value it computes, when the word
 * stands anywhere in the source. A dotted rest may stand in any file: a configuration holds keys another file reads.
 * A family read by a name the source does not spell is named in OPEN.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..", "..");
const SOURCES = ["app", "components", "lib", "models", "api", "config", "server", "i18n"];
const MESSAGES = path.join(ROOT, "messages", "en");

/** Families read by a computed name, each with the file that reads it. */
const OPEN = [
  // By the code the server sends.
  { keys: /^errors\./, reader: "lib/errors/errorMessages.ts" },
  { keys: /^common\.fieldErrors\./, reader: "lib/errors/errorMessages.ts" },
  // By the resource's own key, off the catalogue itself.
  { keys: /^access\.resources\.\w+\.label$/, reader: "api/modules/operations/read/roleGrants.ts" },
];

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

const stringsIn = (node) => {
  const out = [];
  const visit = (inner) => {
    if (ts.isStringLiteral(inner)) out.push(inner.text);
    ts.forEachChild(inner, visit);
  };
  visit(node);
  return out;
};

/** Whether what a translator is called with is spelled out on the spot, whichever branch is taken. */
const isSpelled = (node) => {
  if (ts.isConditionalExpression(node)) return isSpelled(node.whenTrue) && isSpelled(node.whenFalse);
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return isSpelled(node.expression);
  return ts.isStringLiteralLike(node) || ts.isTemplateExpression(node);
};

/** One file: what it writes, the namespaces it opens, the type names it uses, and the types it declares. */
const readFile = (name, text) => {
  const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, name.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const file = { words: new Set(), shapes: new Set(), opened: new Set(), typeNames: new Set(), declared: [], computes: false };
  const visit = (node, declaring) => {
    if (ts.isStringLiteralLike(node) && WORD.test(node.text)) file.words.add(node.text);
    // `{ APPROVED: … }` and `leave: …`: a record's own key is often the catalogue's.
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) file.words.add(node.name.text);
    if (ts.isTemplateExpression(node)) {
      file.shapes.add([node.head.text, ...node.templateSpans.map((span) => HOLE + span.literal.text)].join(""));
    }
    // `"kind." + kind`
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken && ts.isStringLiteral(node.left)) {
      file.shapes.add(node.left.text + HOLE);
    }
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(source);
      const [argument] = node.arguments;
      if (OPENS.test(callee)) {
        // With no namespace of its own the translator reads from the top.
        const named = argument ? stringsIn(argument) : [];
        for (const namespace of named.length > 0 ? named : [""]) file.opened.add(namespace);
      } else if (argument && /^(t|t[A-Z]\w*)(\.(rich|raw|has|markup))?$/.test(callee) && !isSpelled(argument)) {
        file.computes = true;
      }
    }
    // `typeof useTranslations<"area">`
    if (ts.isTypeQueryNode(node) && OPENS.test(node.exprName.getText(source))) {
      const named = (node.typeArguments ?? []).flatMap(stringsIn);
      for (const namespace of named) (declaring ? declaring.opens : file.opened).add(namespace);
      if (declaring) for (const namespace of named) file.opened.add(namespace);
    }
    if (ts.isTypeReferenceNode(node)) (declaring ? declaring.uses : file.typeNames).add(node.typeName.getText(source));
    const inside = ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)
      ? { name: node.name.text, opens: new Set(), uses: new Set() }
      : declaring;
    if (inside !== declaring) file.declared.push(inside);
    ts.forEachChild(node, (child) => visit(child, inside));
  };
  visit(source, null);
  return file;
};

/** Each file's namespaces with those its types hand it: `t: LifecycleT` is the translator of `lifecycle`. */
const withHandedTranslators = (files) => {
  const byName = new Map();
  for (const file of files) {
    for (const type of file.declared) {
      const known = byName.get(type.name) ?? { opens: new Set(), uses: new Set() };
      for (const namespace of type.opens) known.opens.add(namespace);
      for (const used of type.uses) known.uses.add(used);
      byName.set(type.name, known);
    }
  }
  for (let grew = true; grew;) {
    grew = false;
    for (const type of byName.values()) {
      for (const used of type.uses) {
        for (const namespace of byName.get(used)?.opens ?? []) {
          if (!type.opens.has(namespace)) { type.opens.add(namespace); grew = true; }
        }
      }
    }
  }
  for (const file of files) {
    for (const name of [...file.typeNames, ...file.declared.map((type) => type.name)]) {
      for (const namespace of byName.get(name)?.opens ?? []) file.opened.add(namespace);
    }
  }
  return files;
};

const patternsOf = (shapes) =>
  [...shapes]
    .filter((shape) => /^[\w.\-\u0000]+$/.test(shape) && /[a-zA-Z]/.test(shape.replace(/\u0000/g, "")))
    .map((shape) => new RegExp(`^${shape.split(HOLE).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+")}$`));

const unreadKeys = (keys, texts) => {
  const files = withHandedTranslators(texts.map(([name, text]) => readFile(name, text)));
  const everyWord = new Set(files.flatMap((file) => [...file.words]));
  const readers = new Map();
  for (const file of files) {
    file.patterns = patternsOf(file.shapes);
    for (const namespace of file.opened) readers.set(namespace, [...(readers.get(namespace) ?? []), file]);
  }
  const isRead = (namespace, rest) => {
    const open = readers.get(namespace);
    if (!open) return false;
    const spelled = rest.join(".");
    if (rest.length > 1 && everyWord.has(spelled)) return true;
    return open.some((file) => {
      if (file.words.has(spelled) || file.patterns.some((pattern) => pattern.test(spelled))) return true;
      if (file.computes && everyWord.has(spelled)) return true;
      // `t.raw("steps")` hands over everything under it.
      return rest.some((_, end) => end > 1 && everyWord.has(rest.slice(0, end).join(".")));
    });
  };
  return keys.filter((key) => {
    if (OPEN.some(({ keys: open }) => open.test(key))) return false;
    const parts = key.split(".");
    return !parts.some((_, at) => isRead(parts.slice(0, at).join("."), parts.slice(at)));
  });
};

const unread = () => unreadKeys(allKeys(), sourceFiles().map((file) => [file, fs.readFileSync(file, "utf8")]));

module.exports = { unread, unreadKeys, allKeys, OPEN, ROOT };

if (require.main === module) console.log(unread().join("\n"));
