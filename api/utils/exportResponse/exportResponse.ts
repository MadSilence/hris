/** The export format from the query string. Anything other than `csv` is `xlsx`, the modal's default. */
export type ExportFormat = "csv" | "xlsx";

export const formatOf = (req: Request): ExportFormat =>
  new URL(req.url).searchParams.get("format") === "csv" ? "csv" : "xlsx";

type StreamOptions = {
  /** The browser may keep it for five minutes. Private: the answer depends on who asks, so no shared cache may. */
  privateCache?: boolean;
  /** The download's name when the backend gives none. */
  fallbackName?: string;
};

/** Passes the Java binary response through unbuffered (a file can be large), with only its type and `Content-Disposition`. */
export const streamBinary = (backendResponse: Response, { privateCache = false, fallbackName }: StreamOptions = {}) =>
  new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: {
      "Content-Type": backendResponse.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition":
        backendResponse.headers.get("content-disposition") ?? (fallbackName ? `attachment; filename="${fallbackName}"` : "attachment"),
      ...(privateCache ? { "Cache-Control": "private, max-age=300" } : {}),
    },
  });
