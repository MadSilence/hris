/**
 * Turns the backend's path for an uploaded file into the one a page writes. `/uploads/*` is served by every host, so
 * it stays relative (image policy `'self'`). Idempotent: an absolute URL or a site-relative path is returned as is.
 */
export function resolveBackendAssetUrl(path?: string | null): string | null {
  if (!path) return null;

  // An old shape: an absolute URL stored as if it were a key, `/uploads/https://…`.
  if (path.includes("/uploads/http")) {
    const idx = path.indexOf("/uploads/");
    const inner = path.substring(idx + "/uploads/".length);

    if (inner.startsWith("http")) {
      return inner;
    }
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return path.startsWith("/") ? path : `/${path}`;
}
