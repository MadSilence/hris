import type { DocumentTemplate } from "@/models/documentTemplates";

export const TEMPLATES_HREF = "/settings/people/document-templates";
export const templateHref = (id: string) => `${TEMPLATES_HREF}/${id}`;

/** At most one chip: a published text that no longer works outweighs a draft that differs. */
export const templateMark = (t: DocumentTemplate): "problems" | "draft" | "changed" | null => {
  if (!t.published) return "draft";
  if (t.problems.length > 0) return "problems";
  return t.draftAhead ? "changed" : null;
};

/** A file as its template is called: without the ending. */
export const importedName = (fileName: string) => fileName.replace(/\.docx$/i, "");

/** "New template", then "New template 2": a name is taken whatever its case, by an archived template too. */
export const freeTemplateName = (taken: string[], name: string, numbered: (n: number) => string): string => {
  const used = new Set(taken.map((n) => n.trim().toLocaleLowerCase()));
  if (!used.has(name.toLocaleLowerCase())) return name;
  let n = 2;
  while (used.has(numbered(n).toLocaleLowerCase())) n++;
  return numbered(n);
};
