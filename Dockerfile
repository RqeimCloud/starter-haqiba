# Built once per commit in Rqeim's build Job; the running machine never builds.
# An exact Node version: a moving tag changes the base under the layer cache and rebuilds every step.
FROM node:24.22.1-alpine AS deps
WORKDIR /app
# better-sqlite3 compiles from source when no prebuilt binary matches this Node; only this stage has the tools.
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Production dependencies come from the lock file alone, so a commit that only changes code reuses
# this layer instead of installing again. Pruning needs no network and runs beside the build.
FROM deps AS production-deps
RUN npm prune --omit=dev --no-audit --no-fund

# Development: a Rqeim Cloud copy in «dev» mode builds this stage only (`--target dev`) and mounts
# its live files over /app, so an edit shows in the copy's address within seconds. Rebuilt only
# when this file or the package files change. A production build never runs it. compose.yaml's
# environment still applies (the database, APP_KEY); only NODE_ENV is set back to development.
FROM deps AS dev
ENV __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=.rqeim.dev
EXPOSE 3333
CMD ["sh", "-c", "export NODE_ENV=development && node ace migration:run --force && exec node ace serve --hmr"]

FROM deps AS build
COPY . .
RUN node ace build

FROM node:24.22.1-alpine
ENV NODE_ENV=production
WORKDIR /app
# Client libraries are devDependencies: Vite already bundled them into public/assets.
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./
RUN mkdir -p storage/data storage/uploads && chown node:node storage/data storage/uploads
USER node
EXPOSE 3333
# Migrations run before the app takes visitors; a failed one fails the deploy.
CMD ["sh", "-c", "node ace migration:run --force && node bin/server.js"]
