# syntax=docker/dockerfile:1
ARG TURNSTILE_SITE_KEY
ARG TURNSTILE_SECRET
FROM node:22-bookworm AS builder

WORKDIR /app
COPY . .
RUN --mount=type=cache,target=/root/.npm npm ci
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim AS runner
ARG TURNSTILE_SITE_KEY
ARG TURNSTILE_SECRET
WORKDIR /app
RUN --mount=type=cache,target=/var/cache/apt/archives/ \
    --mount=type=cache,target=/var/lib/apt/lists/ \
    npx playwright install --with-deps chromium
COPY --from=builder /app/public ./public
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

ENV PORT=80
ENV NODE_ENV=production
# Must be provided in production
# This will be stayed in the container but GZCTF does not
# provide a way to inject secrets at runtime
ENV TURNSTILE_SITE_KEY=${TURNSTILE_SITE_KEY}
ENV TURNSTILE_SECRET=${TURNSTILE_SECRET}
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 80) + '/healthz').then(r => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1))"]
CMD ["node", "dist/src/server.js"]
