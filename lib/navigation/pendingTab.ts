/**
 * A tab for an address that is known only after a round trip: opened at once, inside the click, because a tab opened
 * after an await is a pop-up the browser blocks.
 */
export const openPendingTab = (): { go: (href: string) => void; close: () => void } => {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  return {
    go: (href) => {
      if (tab) tab.location.href = href;
      else window.open(href, "_blank", "noopener");
    },
    close: () => tab?.close(),
  };
};
