import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { UPLOAD_CEILING_MB } from "./config/uploadCeiling";

/** The request config `next-intl` reads the locale and catalogue from. */
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// The dev server answers its own resources only to localhost; a stack opened from a phone through
// `<ip>.nip.io` gets a page that never hydrates unless its company hosts are allowed.
const rootHost = process.env.APP_ROOT_DOMAIN?.split(":")[0];

const nextConfig: NextConfig = {
  distDir: ".next-dev",
  allowedDevOrigins: rootHost && rootHost !== "localhost" ? [rootHost, `*.${rootHost}`] : undefined,
  // Uploads travel through server actions and `proxy.ts`, whose defaults (1 MB, 10 MB) are below what the backend
  // accepts. Both follow its multipart ceiling, so the size refusal is the backend's, per kind of file.
  experimental: {
    serverActions: { bodySizeLimit: `${UPLOAD_CEILING_MB}mb` },
    proxyClientMaxBodySize: `${UPLOAD_CEILING_MB}mb`,
  },
  // The image (Dockerfile) runs the traced server in `<distDir>/standalone`, not `next start` over node_modules.
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // The Content-Security-Policy is not here: it carries a nonce made per request, so `proxy.ts` sets it
          // (`lib/security`), `frame-ancestors 'none'` included. This header keeps the same rule for older browsers
          // and for the files the middleware does not see.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Browsers ignore it over plain http, so local development is unaffected.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          // Not `no-referrer`: it turns the Origin of a form POST into `null`, which Server Actions refuse.
          // `same-origin` still keeps the token in /invite and /login/reset URLs off other sites.
          { key: "Referrer-Policy", value: "same-origin" },
          // The assistant listens to a spoken question; nothing here asks for any other device.
          { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
