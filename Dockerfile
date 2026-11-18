# Built once per commit in Rqeim's build Job; the running machine never builds.
# An exact Node version: a moving tag changes the base under the layer cache and rebuilds every step.
FROM node:24.22.1-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Production dependencies come from the lock file alone, so a commit that only changes code reuses
# this layer instead of installing again. Pruning needs no network and runs beside the build.
FROM deps AS production-deps
RUN npm prune --omit=dev --no-audit --no-fund

FROM deps AS build
COPY . .
RUN node ace build

FROM node:24.22.1-alpine
ENV NODE_ENV=production
WORKDIR /app
# Client libraries are devDependencies: Vite already bundled them into public/assets.
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./
RUN mkdir -p storage/uploads && chown node:node storage/uploads
USER node
EXPOSE 3333
# Migrations run before the app takes visitors; a failed one fails the deploy.
CMD ["sh", "-c", "node ace migration:run --force && node bin/server.js"]
