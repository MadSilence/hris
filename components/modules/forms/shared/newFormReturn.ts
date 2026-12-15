/**
 * A page that sends someone to write a new form and wants it back: its Back address carries `formFor`, and the
 * editor adds the new form's id as `form` when it returns there.
 */
export const NEW_FORM_FOR = "formFor";
export const NEW_FORM = "form";

/** The editor's Back: unchanged unless the page asked for the new form and one was created. */
export const backWithNewForm = (back: string, createdId: string | null): string => {
  if (!createdId) return back;
  const url = new URL(back, "http://local");
  if (!url.searchParams.has(NEW_FORM_FOR)) return back;
  url.searchParams.set(NEW_FORM, createdId);
  return `${url.pathname}${url.search}${url.hash}`;
};
