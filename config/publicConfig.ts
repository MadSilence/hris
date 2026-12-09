import { PublicEnvironmentConfig } from "@/config/env.types";

/** Where the JWKS lives on the backend — the path is fixed, only the host comes from the env. */
const JWKS_PATH = "/.well-known/jwks.json";

/**
 * The issuer is the backend, so it is derived from `BACKEND_URL` rather than configured twice.
 *
 * The fallback matters: this module is also in the client bundle (via `internalApiClient`), where `BACKEND_URL` is
 * `undefined` and `new URL()` would throw at load. Nothing on the client reads `issuerUri`.
 */
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8081";

const publicConfig: Readonly<PublicEnvironmentConfig> = {
  environment: {
    // Empty, so the browser calls `/api/…` on whatever host it is on: the session cookies live on the company's
    // host, and a fixed origin like `localhost:3000` would never receive them.
    basePath: "",
  },
  auth: {
    issuerUri: new URL(JWKS_PATH, BACKEND_URL).toString(),
  },
  // Server-side variables, handed to the browser through `getPublicEnv` rather than a `NEXT_PUBLIC_`
  // prefix, so one deployment's addresses are not baked into the bundle at build time.
  web: {
    scheme: process.env.APP_SCHEME || "http",
    rootDomain: process.env.APP_ROOT_DOMAIN || "localhost:3000",
  },
};

export default publicConfig;
