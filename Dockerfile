FROM node:22-slim AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
COPY apps/server/package.json apps/server/

RUN pnpm install --frozen-lockfile

COPY packages/shared packages/shared
COPY apps/web apps/web
COPY apps/server apps/server

RUN pnpm -r build

FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV WEB_DIST_DIR=/app/apps/web/dist
# PARENT_PIN must be provided at runtime (Cloud Run secret or env). The server
# refuses to start in production without it. Set CORS_ORIGINS only when the PWA
# is served from a different origin than this container.

RUN corepack enable && corepack prepare pnpm@10.12.4 --activate

COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/shared/package.json packages/shared/
COPY --from=builder /app/apps/server/package.json apps/server/
COPY --from=builder /app/packages/shared packages/shared
COPY --from=builder /app/apps/server/src apps/server/src
COPY --from=builder /app/apps/server/tsconfig.json apps/server/tsconfig.json
COPY --from=builder /app/apps/web/dist apps/web/dist
COPY --from=builder /app/node_modules node_modules
COPY --from=builder /app/apps/server/node_modules apps/server/node_modules
COPY --from=builder /app/packages/shared/node_modules packages/shared/node_modules

EXPOSE 8080
CMD ["./apps/server/node_modules/.bin/tsx", "apps/server/src/index.ts"]
