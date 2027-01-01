/** Puts text on the clipboard. Resolves to whether it got there; never rejects. Say "Copied" only on `true`. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // No clipboard on this page, or the browser refused.
    return false;
  }
}

/**
 * Copies text that is still on its way from the server. Call it inside the click, before any await: a browser
 * honours a clipboard write only while it remembers the click, and Safari forgets it once an answer has been awaited.
 * Resolves to whether the text reached the clipboard; never rejects.
 */
export function copyWhenReady(text: Promise<string>): Promise<boolean> {
  const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
  if (!clipboard) return text.then(() => false, () => false);
  try {
    if (typeof ClipboardItem !== "undefined" && typeof clipboard.write === "function") {
      const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
      return clipboard.write([new ClipboardItem({ "text/plain": blob })]).then(() => true, () => false);
    }
  } catch {
    // A browser whose ClipboardItem takes no promise lands on the plain write below.
  }
  return text.then((value) => clipboard.writeText(value)).then(() => true, () => false);
}
