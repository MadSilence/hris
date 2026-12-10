/**
 * The page's CSP; `proxy.ts` makes a nonce per request and sends the policy on the request and the response.
 * Scripts: only this request's nonce, plus what it loads (`'strict-dynamic'`). Styles allow `'unsafe-inline'`: the
 * accent and several libraries set `style` attributes, which a nonce cannot cover. No `form-action`: Chrome checks
 * the social sign-in form's redirect to the provider against it, and `'self'` would break the buttons.
 */
export type CspMode = "production" | "development";

export const contentSecurityPolicy = (nonce: string, mode: CspMode): string => {
  const development = mode === "development";
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // React's development build evaluates code for its error overlay and fast refresh; production never does.
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(development ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Every image is the app's own: uploads are `/uploads/…` on this host, sample portraits `public/sample-avatars/`.
    // `data:` is a QR code or a signature drawn in the page; `blob:` a picked photo previewed before it is sent.
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    // The browser talks only to its own host (`/api/…`); development adds the reload socket. `blob:` lets `PdfViewer`
    // fetch the blob URL made from a downloaded file — only a script on this page can mint one.
    "connect-src": ["'self'", "blob:", ...(development ? ["ws:", "wss:"] : [])],
    // A document preview opens the downloaded file as a blob in an iframe (PreviewDocumentModal); a trial books its
    // call in NeetoCal's own page, framed inline. Its script arrives through `'strict-dynamic'`.
    "frame-src": ["'self'", "blob:", "https://*.neetocal.com"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
};

/** 128 random bits, base64 — what CSP asks of a nonce. Runs in the Edge runtime, so Web Crypto and `btoa` only. */
export const createNonce = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
};

/** The request header the root layout reads the nonce from, should a component ever need it. */
export const NONCE_HEADER = "x-nonce";
