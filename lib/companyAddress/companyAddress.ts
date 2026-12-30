/**
 * A company's address (the label before the root domain) and how a host is read back into one. Pure and shared by
 * middleware, server, BFF and browser, so one host is never read two ways.
 */

export type WebAddressConfig = {
  scheme: string;
  /** `localhost:3000` locally; the port is part of it. */
  rootDomain: string;
};

export type HostKind = { kind: "root" } | { kind: "company"; subdomain: string };

/**
 * The address last typed into "sign in to your company", kept on the root's own host by that page. Not a
 * credential and not httpOnly: it holds only what the person typed. See `rememberedCompany.ts`.
 */
export const TYPED_COMPANY_COOKIE = "last_company_typed";

/** A DNS label is at most 63 characters. */
export const COMPANY_ADDRESS_MAX_LENGTH = 63;

/**
 * Hosts that are the root under another name. `auth` is where Google and Microsoft send people back: it serves the BFF's round-trip routes and, when one cannot be sent back, the
 * root's `/login/problem`. It is reserved in the backend, so no company can hold it.
 */
const ROOT_ALIASES = ["www", "auth"];

/**
 * What somebody typed, turned into an address. The twin of the backend's `SubdomainService.normalize`; both sides
 * assert the same table of cases, so change them together.
 */
export const normalizeCompanyAddress = (raw: string | null | undefined): string => {
  if (!raw) return "";

  const normalized = raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");

  return normalized.length > COMPANY_ADDRESS_MAX_LENGTH
    ? normalized.slice(0, COMPANY_ADDRESS_MAX_LENGTH).replace(/-+$/, "")
    : normalized;
};

/** What the backend's `CompanyName` allows. The rest of its rule cannot be typed into a one-line field. */
export const COMPANY_NAME_MAX_LENGTH = 100;

/** Letters that no accent can be taken off, and the Cyrillic of the languages the product speaks. */
const LATIN: Record<string, string> = {
  ß: "ss", æ: "ae", œ: "oe", ø: "o", ł: "l", đ: "d", ð: "d", þ: "th", ı: "i",
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i", ї: "i", й: "i",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch",
  ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};

/** An address made from a company's name, "Müller GmbH" → `muller-gmbh`; empty when no letter of it has a Latin one. */
export const companyAddressFrom = (name: string): string =>
  normalizeCompanyAddress(
    name
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/\p{L}/gu, (letter) => LATIN[letter] ?? letter)
      .normalize("NFD")
      .replace(/\p{M}/gu, ""),
  );

/**
 * Which kind of host a request arrived at.
 *
 * Anything that is not `<label>.<root>` reads as the root — an IP address, a misconfigured domain, a
 * deeper subdomain. The root is the safe answer: it holds nothing that belongs to a company.
 */
export const parseHost = (host: string | null | undefined, rootDomain: string): HostKind => {
  if (!host) return { kind: "root" };
  const h = host.trim().toLowerCase();
  const root = rootDomain.trim().toLowerCase();

  if (h === root) return { kind: "root" };

  const suffix = `.${root}`;
  if (!h.endsWith(suffix)) return { kind: "root" };

  const label = h.slice(0, -suffix.length);
  if (!label || label.includes(".") || ROOT_ALIASES.includes(label)) return { kind: "root" };
  if (label !== normalizeCompanyAddress(label)) return { kind: "root" };

  return { kind: "company", subdomain: label };
};

/** `http://localhost:3000` */
export const rootOrigin = (config: WebAddressConfig): string => `${config.scheme}://${config.rootDomain}`;

/** `acme.localhost:3000` — the address as a person reads it. */
export const companyHost = (subdomain: string, config: WebAddressConfig): string =>
  `${subdomain}.${config.rootDomain}`;

/** `http://acme.localhost:3000` */
export const companyOrigin = (subdomain: string, config: WebAddressConfig): string =>
  `${config.scheme}://${companyHost(subdomain, config)}`;

/**
 * The host a request was made to, as the browser typed it.
 *
 * `x-forwarded-host` first: behind a proxy `host` is the proxy's own address, and reading it would
 * put every company on the root.
 */
export const requestHost = (headers: { get(name: string): string | null }): string | null =>
  headers.get("x-forwarded-host")?.split(",")[0]?.trim() || headers.get("host");

/**
 * The origin a request was made to, for a route handler's redirect back to the same host.
 *
 * Not `new URL(request.url).origin`: the dev server answers every host as `localhost:3000`. Only a host of this
 * installation is believed; anything else answers the root, so a forged `Host` cannot steer a redirect.
 */
export const requestOrigin = (headers: { get(name: string): string | null }, config: WebAddressConfig): string => {
  const host = (requestHost(headers) ?? "").toLowerCase();
  const root = config.rootDomain.toLowerCase();
  const ours = host === root || (host.endsWith(`.${root}`) && !host.slice(0, -root.length - 1).includes("."));
  return ours ? `${config.scheme}://${host}` : rootOrigin(config);
};
