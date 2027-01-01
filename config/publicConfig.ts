import { PublicEnvironmentConfig } from "@/config/env.types";

/**
 * The fallback matters: this module is also in the client bundle (via `internalApiClient`), where `BACKEND_URL` is
 * `undefined` and `new URL()` would throw at load. Nothing on the client reads either address.
 */
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8081";

const publicConfig: Readonly<PublicEnvironmentConfig> = {
  environment: {
    // Empty, so the browser calls `/api/…` on whatever host it is on: the session cookies live on the company's
    // host, and a fixed origin like `localhost:3000` would never receive them.
    basePath: "",
  },
  backendUrl: BACKEND_URL,
  auth: {
    jwksUri: new URL("/.well-known/jwks.json", BACKEND_URL).toString(),
  },
  // Server-side variables, handed to the browser through `getPublicEnv` rather than a `NEXT_PUBLIC_`
  // prefix, so one deployment's addresses are not baked into the bundle at build time.
  web: {
    scheme: process.env.APP_SCHEME || "http",
    rootDomain: process.env.APP_ROOT_DOMAIN || "localhost:3000",
  },
};

export default publicConfig;
