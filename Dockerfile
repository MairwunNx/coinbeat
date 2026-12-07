# Coinbeat runs its TypeScript straight from src/: Bun needs no build step, and the widgets build on start.
# The Bun here is always the one in package.json's packageManager.
FROM oven/bun:1.4.5-alpine AS install
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4.5-alpine
WORKDIR /app
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
COPY --from=install /app/node_modules node_modules
COPY package.json bunfig.toml ./
COPY src src

# SQLite lives here by default (DATABASE_URL=sqlite:///data/coinbeat.db): mount a volume, or it dies with the container.
RUN mkdir -p /data && chown bun:bun /data
VOLUME /data

USER bun
EXPOSE 8080/tcp
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -q --spider "http://localhost:${PORT:-8080}/health" || exit 1
CMD ["bun", "src/app/main.ts"]
