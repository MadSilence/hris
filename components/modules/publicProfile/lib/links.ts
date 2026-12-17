/**
 * The links a person shows: what they type ("dribbble.com/kate") becomes a web address the server takes
 * ("https://dribbble.com/kate"), and the card shows the handle ("kate").
 */

const SCHEME = /^https?:\/\//i;

/** What is typed, as the address that is saved: a scheme added when there is none; empty stays empty. */
export function normalizeLink(text: string): string {
  const value = text.trim();
  if (!value) return "";
  return SCHEME.test(value) ? value : `https://${value}`;
}

/** LinkedIn takes a bare handle too: "katewilson" is their profile. */
export function normalizeLinkedin(text: string): string {
  const value = text.trim();
  if (/^[\w-]+$/.test(value) && !value.includes(".")) return `https://www.linkedin.com/in/${value}`;
  return normalizeLink(value);
}

/** Whether the server will take it: http or https, a site with a dot in its name, no spaces. */
export function isLink(address: string): boolean {
  if (!address || /\s/.test(address)) return false;
  try {
    const url = new URL(address);
    const host = url.hostname;
    return (url.protocol === "http:" || url.protocol === "https:")
      && host.includes(".") && !host.startsWith(".") && !host.endsWith(".");
  } catch {
    return false;
  }
}

/** The address as a field shows it: no scheme, no "www.", no slash at the end. */
export function linkForField(address: string | null | undefined): string {
  if (!address) return "";
  return address.replace(SCHEME, "").replace(/^www\./i, "").replace(/\/+$/, "");
}

const hostOf = (address: string): string | null => {
  try {
    return new URL(normalizeLink(address)).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return null;
  }
};

/** The handle a card shows: the address's last part ("katewilson"), or the site when there is no path. */
export function linkHandle(address: string): string {
  try {
    const url = new URL(normalizeLink(address));
    const parts = url.pathname.split("/").filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] ?? url.hostname.replace(/^www\./i, ""));
  } catch {
    return address;
  }
}

export type LinkSite =
  | "linkedin" | "dribbble" | "behance" | "github" | "gitlab" | "x" | "instagram" | "youtube" | "figma" | "medium"
  | "facebook" | "telegram" | "other";

const SITES: [string, LinkSite][] = [
  ["linkedin.com", "linkedin"],
  ["dribbble.com", "dribbble"],
  ["behance.net", "behance"],
  ["github.com", "github"],
  ["gitlab.com", "gitlab"],
  ["x.com", "x"],
  ["twitter.com", "x"],
  ["instagram.com", "instagram"],
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["figma.com", "figma"],
  ["medium.com", "medium"],
  ["facebook.com", "facebook"],
  ["t.me", "telegram"],
];

/** Which site a link is on, for its icon; "other" takes the plain link icon. */
export function linkSite(address: string): LinkSite {
  const host = hostOf(address);
  if (!host) return "other";
  return SITES.find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] ?? "other";
}
