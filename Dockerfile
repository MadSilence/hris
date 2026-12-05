# syntax=docker/dockerfile:1

# The web app's image (HARDENING_PLAN 7.9): Next's standalone output on Node 24, the same version CI checks with.
# One image for staging and production — everything that differs is read from the environment at run time
# (BACKEND_URL, APP_ROOT_DOMAIN, APP_SCHEME, APP_PROXY_HOPS, APP_ROOT_SITE_OPEN); nothing is baked in at build time,
# which is why the app has no NEXT_PUBLIC_ variable and must not gain one.

# ── build ────────────────────────────────────────────────────────────────────
FROM node:24-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS build

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# The lockfile first: a change in the sources then reuses the installed packages.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ── runtime ──────────────────────────────────────────────────────────────────
FROM node:24-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f

WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# Not root (PRODUCTION_READINESS_DESIGN.md S12), as the backend's image. The image's own `node` user is uid 1000;
# a fixed uid of our own, as in hris-api, so the two read alike. Nothing here is written at run time.
RUN groupadd --system --gid 10001 app && useradd --system --uid 10001 --gid app --no-create-home app

# `output: "standalone"` (next.config.ts) traces what the server needs into `<distDir>/standalone`; the static files
# and `public/` are not traced and are copied beside it, where its `server.js` looks for them.
COPY --from=build --chown=root:root /app/.next-dev/standalone ./
COPY --from=build --chown=root:root /app/.next-dev/static ./.next-dev/static
COPY --from=build --chown=root:root /app/public ./public

USER app

EXPOSE 3000

CMD ["node", "server.js"]
