FROM node:26.13.1-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build

WORKDIR /app

RUN npm install --global pnpm@10.6.5

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/frontend/package.json packages/frontend/package.json
COPY packages/bookshelf/package.json packages/bookshelf/package.json
RUN pnpm install --frozen-lockfile

COPY packages/frontend packages/frontend
COPY packages/bookshelf packages/bookshelf
COPY packages/citizen-assets packages/citizen-assets
COPY packages/.env.production packages/.env.production
RUN pnpm --filter atelier build

FROM nginx/nginx-unprivileged:1.31.10-alpine-slim@sha256:b125539a0e6c08eb102667d7048381aa6ee3ef42b71ef3b2ca3183e1093150f9

# hadolint ignore=DL3066
USER root
# hadolint ignore=DL3017
RUN apk upgrade --no-cache
USER 101

COPY packages/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/packages/frontend/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
