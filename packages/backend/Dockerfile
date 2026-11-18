FROM golang:1.26.5-alpine AS build
# hadolint global ignore=DL3059
WORKDIR /src
COPY packages/citizen-assets /citizen-assets
COPY packages/backend/go.mod packages/backend/go.sum ./
COPY packages/backend/*.go ./
COPY packages/backend/catalog ./catalog
COPY packages/backend/models ./models
COPY packages/backend/migrations ./migrations
RUN CGO_ENABLED=0 go build -o /atelier-backend .

FROM alpine:3.22

# hadolint ignore=DL3017
RUN apk upgrade --no-cache && adduser -D -H -u 10001 appuser
COPY --from=build /atelier-backend /atelier-backend
USER 10001
ENV TRUST_PROXY=true
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 CMD ["wget", "-q", "-O", "/dev/null", "http://localhost:8080/health"]
ENTRYPOINT ["/atelier-backend"]
