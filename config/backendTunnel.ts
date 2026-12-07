/**
 * TEMPORARY — remove when the backend moves to a server. ngrok's free tunnel answers a browser User-Agent (which we
 * forward to Java) with a warning page; this header skips it, sent only to an ngrok `BACKEND_URL`. To remove: delete
 * this file and its callers.
 */
const NGROK_HOST = /\.ngrok(-free)?\.(app|dev|io)$/i;

const isNgrok = (backendUrl: string | undefined): boolean => {
  if (!backendUrl) return false;
  try {
    return NGROK_HOST.test(new URL(backendUrl).hostname);
  } catch {
    return false;
  }
};

export const backendTunnelHeaders = (
  backendUrl: string | undefined = process.env.BACKEND_URL,
): Record<string, string> => (isNgrok(backendUrl) ? { "ngrok-skip-browser-warning": "1" } : {});
