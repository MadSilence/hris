import publicConfig from "@/config/publicConfig";
import { parseHost, requestHost } from "./companyAddress";

/** The company a request was made to, or null on the root. The host is the only source: never a body, never a query. */
export const companyOfRequest = (headers: { get(name: string): string | null }): string | null => {
  const host = parseHost(requestHost(headers), publicConfig.web.rootDomain);
  return host.kind === "company" ? host.subdomain : null;
};
