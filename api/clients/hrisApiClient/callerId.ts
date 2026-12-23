import { cookies } from "next/headers";
import jsonwebtoken from "jsonwebtoken";
import { ACCESS_COOKIE } from "@/config/security/sessionCookieNames";
import { scopedBearer } from "./bearerScope";

/**
 * Whose token the calls go out with, read from the token itself. The signature is not checked here: Java checks it on
 * every call, so this tells "me" from somebody else and never decides a right.
 */
export const callerId = async (): Promise<string | null> => {
  const token = scopedBearer() ?? (await cookies()).get(ACCESS_COOKIE)?.value;
  const payload = token ? jsonwebtoken.decode(token) : null;
  return payload && typeof payload === "object" ? payload.sub ?? null : null;
};
