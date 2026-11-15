FROM node:26.13.0-alpine AS build

WORKDIR /app

RUN npm install --global pnpm@10.6.5

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/frontend/package.json packages/frontend/package.json
COPY packages/bookshelf/package.json packages/bookshelf/package.json
RUN pnpm install --frozen-lockfile

COPY packages/frontend packages/frontend
COPY packages/bookshelf packages/bookshelf
ARG VITE_API_URL
RUN if [ -z "$VITE_API_URL" ]; then echo "VITE_API_URL build arg is required" >&2; exit 1; fi \
    && pnpm --filter atelier build

FROM nginxinc/nginx-unprivileged:1.31.3-alpine-slim

# hadolint ignore=DL3066
USER root
# hadolint ignore=DL3017
RUN apk upgrade --no-cache
USER 101

ARG VITE_API_URL
ENV API_ORIGIN=${VITE_API_URL}

COPY packages/frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/packages/frontend/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
