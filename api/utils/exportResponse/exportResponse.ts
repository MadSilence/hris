/** The export format from the query string. Anything other than `csv` is `xlsx`, the modal's default. */
export type ExportFormat = "csv" | "xlsx";

export const formatOf = (req: Request): ExportFormat =>
  new URL(req.url).searchParams.get("format") === "csv" ? "csv" : "xlsx";

/** Passes the Java binary response through unbuffered (an export can be large), with only its type and `Content-Disposition`. */
export const streamBinary = (backendResponse: Response) =>
  new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: {
      "Content-Type": backendResponse.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": backendResponse.headers.get("content-disposition") ?? "attachment",
    },
  });
