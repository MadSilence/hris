/**
 * Values the web app keeps a copy of are the backend's own: a colour or a node missing there is refused on saving, one
 * missing here is never offered. Read from the backend's source, so it is skipped, by name, where the backend is not
 * checked out beside this repository.
 */
import fs from "fs";
import path from "path";
import { getSchema, type AnyExtension } from "@tiptap/core";

import { AUTOMATION_ICONS } from "@/components/modules/automations/shared/AutomationIcon";
import { KNOWN_PLACEHOLDERS } from "@/components/modules/automations/settings/tokens/TokenTextField";
import { LIMITS } from "@/components/modules/forms/editor/editorModel";
import { MESSAGE_MAX } from "@/components/modules/forms/send/sendDraft";
import { isSafeHref } from "@/components/modules/hub/document/doc";
import { hubExtensions } from "@/components/modules/hub/document/extensions";
import { HUB_IMAGE_ACCEPT } from "@/components/modules/hub/document/PageBodyEditor";
import { isSafeNoteHref } from "@/components/modules/notes/editor/noteDoc";
import { templateExtensions } from "@/components/modules/settings/modules/documentTemplates/editor/extensions";
import { MAX_BYTES } from "@/components/modules/settings/modules/documentTemplates/list/ImportWindow";
import { FORM_COLOURS, FORM_ICONS } from "@/models/forms";

// Server actions, which need a server to load; only the window's limit is read here.
jest.mock("@/components/modules/settings/modules/documentTemplates/actions", () => ({}));

const JAVA = path.resolve(__dirname, "../../hris-api/src/main/java/com/example");
const besideBackend = fs.existsSync(JAVA);

const java = (file: string) => fs.readFileSync(path.join(JAVA, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const strings = (source: string) => [...source.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);

/** What a constant is set to, up to its semicolon — one inside a string does not end it. */
const constant = (file: string, name: string): string => {
  const found = java(file).match(new RegExp(`\\b${name}\\s*=\\s*((?:"(?:[^"\\\\]|\\\\.)*"|[^";])*);`));
  if (!found) throw new Error(`${name} is not in ${file}`);
  return found[1];
};
const list = (file: string, name: string) => strings(constant(file, name));
const number = (file: string, name: string) =>
  constant(file, name).split("*").reduce((product, part) => product * Number(part.trim().replace(/_|L$/g, "")), 1);
const sorted = (values: Iterable<string>) => [...values].sort();

(besideBackend ? describe : describe.skip)("the values kept on both sides (needs hris-api beside hris)", () => {
  it("a form's colours and icons", () => {
    const look = "entities/forms/FormLook.java";
    expect(["ACCENT", ...list(look, "COLOURS")]).toEqual([...FORM_COLOURS]);
    expect(list(look, "ICONS")).toEqual([...FORM_ICONS]);
  });

  it("a form's limits", () => {
    const questions = "features/forms/service/FormQuestions.java";
    const form = "features/forms/service/FormService.java";
    expect({
      name: number(form, "NAME_MAX"),
      description: number(form, "DESCRIPTION_MAX"),
      label: number(questions, "LABEL_MAX"),
      questionDescription: number(questions, "DESCRIPTION_MAX"),
      option: number(questions, "OPTION_MAX"),
      options: number(questions, "OPTIONS_MAX"),
      scaleLabel: number(questions, "SCALE_LABEL_MAX"),
      questions: number(questions, "MAX_QUESTIONS"),
    }).toEqual(LIMITS);
    expect(number("features/forms/service/FormSendingService.java", "MESSAGE_MAX")).toBe(MESSAGE_MAX);
  });

  it("an automation's icons", () => {
    expect(sorted(list("features/automations/service/AutomationIcons.java", "OFFERED"))).toEqual(sorted(Object.keys(AUTOMATION_ICONS)));
  });

  it("the placeholders of a text", () => {
    const engine = "features/automations/engine";
    expect(
      sorted([
        ...list("features/textfields/Placeholders.java", "NAMES"),
        ...list(`${engine}/AutomationEventFacts.java`, "PLACEHOLDERS"),
        ...list(`${engine}/AutomationHolidays.java`, "NAME"),
        ...list(`${engine}/AutomationHolidays.java`, "DATE"),
        ...list(`${engine}/AutomationValidatorTokens.java`, "DOCUMENT"),
      ]),
    ).toEqual(sorted(KNOWN_PLACEHOLDERS));
  });

  it("the files that may be put in", () => {
    expect(sorted(list("features/hub/service/HubFileService.java", "TYPES"))).toEqual(sorted(HUB_IMAGE_ACCEPT.split(",")));
    expect(number("features/documents/templates/TemplateDocx.java", "MAX_BYTES")).toBe(MAX_BYTES);
  });

  const document = "features/richText/HubDocument.java";
  const editors: [string, string, string, () => AnyExtension[]][] = [
    ["a post", "POST_NODES", "MARKS", () => hubExtensions("POST", "")],
    ["a page", "PAGE_NODES", "MARKS", () => hubExtensions("PAGE", "")],
    ["a document template", "TEMPLATE_NODES", "TEMPLATE_MARKS", () => templateExtensions({ title: "", body: "" })],
  ];

  it.each(editors)("the nodes, marks and attributes of %s", (_what, nodes, marks, extensions) => {
    const schema = getSchema(extensions());
    expect(sorted(Object.keys(schema.nodes))).toEqual(sorted(list(document, nodes)));
    expect(sorted(Object.keys(schema.marks))).toEqual(sorted(list(document, marks)));

    const allowed = new Map(
      [...constant(document, "NODE_ATTRS").matchAll(/Map\.entry\("(\w+)", Set\.of\(([^)]*)\)\)/g)].map((m) => [m[1], strings(m[2])]),
    );
    const refused = Object.values(schema.nodes).flatMap((node) =>
      Object.keys(node.spec.attrs ?? {}).filter((attr) => !allowed.get(node.name)?.includes(attr)).map((attr) => `${node.name}.${attr}`),
    );
    expect(refused).toEqual([]);
  });

  const LINKS = [
    "https://example.test", " HTTPS://example.test ", "mailto:ada@example.test", "http://example.test", "javascript:alert(1)",
    "data:text/html,x", "//example.test", "/hub", "/hub/handbook/1?x=1#a", "/hub/<script>", "/hubs", "/people", "",
    `https://${"a".repeat(1992)}`, `https://${"a".repeat(1993)}`,
  ];

  /** The backend's `safeHref`, made from what its source says. */
  const theirs = (file: string, inside: RegExp | null) => {
    const body = java(file).split("boolean safeHref(String href) {")[1].split("\n    }")[0];
    const starts = [...body.matchAll(/startsWith\("([^"]+)"\)/g)].map((m) => m[1]);
    const longest = Number(body.match(/length\(\) > (\d+)/)?.[1]);
    expect(body.includes("INTERNAL_PATH")).toBe(inside !== null);
    return (href: string) => {
      const h = href.trim();
      return h.length <= longest && (starts.some((s) => h.toLowerCase().startsWith(s)) || Boolean(inside?.test(h)));
    };
  };

  it("the links that may be written", () => {
    const inside = strings(constant(document, "INTERNAL_PATH"))[0].replace(/\\\\/g, "\\");
    expect(LINKS.filter(isSafeHref)).toEqual(LINKS.filter(theirs(document, new RegExp(inside))));
    expect(LINKS.filter(isSafeNoteHref)).toEqual(LINKS.filter(theirs("features/notes/service/NoteBody.java", null)));
  });
});
