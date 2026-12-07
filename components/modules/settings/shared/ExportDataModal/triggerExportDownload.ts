import { ExportDataFormat } from "@/components/modules/settings/shared/ExportDataModal/ExportDataForm";
import { internalApiClient } from "@/components/clients/apiClient";
import { showError } from "@/lib/errors/errorToast";

/**
 * Downloads an export through `InternalApiClient`, never a bare `fetch`: the client renews an expired
 * session, maps statuses onto typed errors and dispatches `hris:forbidden`; its `fetch` returns the raw
 * `Response` for the bytes. A `basePath` written as `/api/…` has the prefix stripped here.
 */
export const triggerExportDownload = async (
  basePath: string,
  format: ExportDataFormat,
  extraParams?: Record<string, string>,
): Promise<void> => {
  const params = new URLSearchParams({ format, ...(extraParams ?? {}) });
  const path = `${stripApiPrefix(basePath)}?${params.toString()}`;

  /*
   * The client announces a refusal only for writes, but an export is a pressed button owed an answer,
   * and call sites `void` this promise, so the failure is shown here.
   */
  let response: Response;
  try {
    response = await internalApiClient.fetch(path, { method: "GET" });
  } catch (error) {
    showError(error);
    throw error;
  }

  await saveResponse(response, fallbackFilename(basePath, format));
};

/**
 * The same download for an export whose request is a body (People: the whole table view). The caller
 * shows failures: a POST's 403 is already announced by the client, and anything else belongs in the
 * still-open dialog.
 */
export const triggerExportPostDownload = async (
  basePath: string,
  format: ExportDataFormat,
  body: unknown,
): Promise<void> => {
  const params = new URLSearchParams({ format });
  const path = `${stripApiPrefix(basePath)}?${params.toString()}`;

  const response = await internalApiClient.fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

  await saveResponse(response, fallbackFilename(basePath, format));
};

/** Hands the bytes to the browser under the name `Content-Disposition` gives, or the fallback. */
export const saveResponse = async (response: Response, fallbackName: string): Promise<void> => {
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = parseFilename(response.headers.get("content-disposition")) ?? fallbackName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(objectUrl);
};

/** The client prepends `/api` itself; a call site that already wrote it must not get it twice. */
const stripApiPrefix = (basePath: string): string =>
  basePath.startsWith("/api/") ? basePath.slice("/api".length) : basePath;

const parseFilename = (contentDisposition: string | null): string | null => {
  if (!contentDisposition) return null;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(contentDisposition);
  return match ? decodeURIComponent(match[1]) : null;
};

const fallbackFilename = (basePath: string, format: ExportDataFormat): string => {
  const resource = basePath.split("/").filter(Boolean).pop() ?? "export";
  return `${resource}.${format}`;
};
