import { FORM_CATEGORIES, type FormCategory, type FormSummary } from "@/models/forms";
import { compareNames } from "@/lib/compareNames";

/** Two rows of four: a group shows this many until its own chip is picked. "No category" has no chip, so it shows all. */
export const GROUP_LIMIT = 8;

/** `category` null is the last group, "No category": forms nobody has filed yet. */
export type FormGroup = { category: FormCategory | null; total: number; forms: FormSummary[]; more: boolean };

const byName = (a: FormSummary, b: FormSummary) => compareNames(a.name, b.name);

const matching = (forms: FormSummary[], query: string, only: FormCategory | null) => {
  const q = query.trim().toLocaleLowerCase();
  return forms.filter((f) => (!q || f.name.toLocaleLowerCase().includes(q)) && (only === null || f.category === only));
};

/**
 * The page's groups, in the chips' order, each A–Z, "No category" last. A search runs across every category; one
 * picked category shows all of its forms.
 */
export const groupForms = (forms: FormSummary[], query: string, only: FormCategory | null): FormGroup[] => {
  const found = matching(forms, query, only);
  const categories: (FormCategory | null)[] = only === null ? [...FORM_CATEGORIES, null] : [only];
  return categories
    .map((category) => {
      const all = found.filter((f) => f.category === category).sort(byName);
      const limited = only === null && category !== null && all.length > GROUP_LIMIT;
      return { category, total: all.length, forms: limited ? all.slice(0, GROUP_LIMIT) : all, more: limited };
    })
    .filter((g) => g.total > 0);
};

/** The archive: one flat grid, A–Z; the search and the category chips still narrow it. */
export const archivedForms = (forms: FormSummary[], query: string, only: FormCategory | null): FormSummary[] =>
  matching(forms, query, only).sort(byName);
