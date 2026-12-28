# Built once per commit in Rqeim's build Job; the running machine never builds.
# An exact Node version: a moving tag changes the base under the layer cache and rebuilds every step.
FROM node:24.22.1-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# better-sqlite3 ships its Alpine binary, so no compiler is installed; package.json's allowScripts
# keeps npm from starting node-gyp for it, which would ask for Python. Every deploy downloads and
# unpacks this layer, so source maps and SQLite's C source leave it here.
RUN npm ci --no-audit --no-fund && npm cache clean --force \
  && rm -rf node_modules/better-sqlite3/deps node_modules/better-sqlite3/src \
  && find node_modules -type f -name '*.map' -delete

# Production dependencies come from the lock file alone, so a commit that only changes code reuses
# this layer instead of installing again. Pruning needs no network and runs beside the build.
# npm keeps the build tools that a server package names as a peer; nothing loads them in production.
FROM deps AS production-deps
RUN npm prune --omit=dev --no-audit --no-fund \
  && cd node_modules \
  && rm -rf vite @voidzero-dev lightningcss* typescript @typescript tsrs @tsrs @oxlint @ts-morph @ast-grep \
  && find . -type f \( -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \) -delete

# The pages' packages as the development server wants them, made here once: made by the server
# itself, a copy's first page takes twice as long and 120 MB more memory.
FROM deps AS dev-packages
COPY . .
RUN node --input-type=module -e "import { optimizeDeps, resolveConfig } from 'vite'; \
  await optimizeDeps(await resolveConfig({}, 'serve', 'development'))"

# Development: a Rqeim Cloud copy in «dev» mode builds this stage only (`--target dev`) and mounts
# its live files over /app, so an edit shows in the copy's address within seconds. Rebuilt only
# when this file or the package files change. A production build never runs it. compose.yaml's
# environment still applies (the database, APP_KEY); only NODE_ENV is set back to development.
FROM deps AS dev
COPY --from=dev-packages /app/node_modules/.vite ./node_modules/.vite
ENV __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=.rqeim.dev
EXPOSE 3333
CMD ["sh", "-c", "export NODE_ENV=development && node ace migration:run --force && exec node ace serve --hmr"]

FROM deps AS build
COPY . .
# The second step gathers the web server's packages into a few files, so it starts in seconds.
RUN node ace build && node scripts/bundle.mjs

FROM node:24.22.1-alpine
ENV NODE_ENV=production
WORKDIR /app
# Client libraries are devDependencies: Vite already bundled them into public/assets.
COPY --link --from=production-deps /app/node_modules ./node_modules
COPY --link --from=build --chown=1000:1000 /app/build ./
RUN mkdir -p storage/data storage/uploads && chown node:node storage/data storage/uploads
USER node
EXPOSE 3333
# The server runs the migrations before it takes visitors (start/migrate.ts); a failed one fails the deploy.
CMD ["node", "server/bin/server.js"]
