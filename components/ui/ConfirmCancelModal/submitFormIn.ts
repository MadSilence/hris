import type { RefObject } from "react";

/**
 * Saves a dialog's form from outside it — the leave question's Save — the way its own submit button would, so the
 * form's validation and its errors under the fields run as usual.
 */
export function submitFormIn(container: RefObject<HTMLElement | null>) {
  container.current?.querySelector("form")?.requestSubmit();
}
