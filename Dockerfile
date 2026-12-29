# builder stage
FROM node:22-alpine AS builder
WORKDIR /app

ENV HUSKY=0 \
    CYPRESS_INSTALL_BINARY=0

RUN corepack enable

# Cache dependency download layer without running workspace postinstall yet
COPY package.json yarn.lock .yarnrc.yml ./
RUN yarnpkg install --immutable --mode=skip-build

# Copy source, run native/workspace builds, and build SPA
COPY . .
RUN yarnpkg rebuild && yarnpkg build

# runtime stage
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/spa /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
