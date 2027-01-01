import { isRefusal } from "@/lib/errors/isRefusal";

/**
 * What a file route behind a link's token answers when there is no file: 404 for every refusal, so nothing is said
 * about why, and 503 when the server was not there to ask, so the page does not call a good link dead.
 */
export const publicFileError = (error: unknown): Response => new Response(null, { status: isRefusal(error) ? 404 : 503 });
