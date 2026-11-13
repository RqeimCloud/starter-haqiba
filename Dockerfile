# Built once per commit in Rqeim's build Job; the running machine never builds.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN node ace build

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/build ./
# Client libraries are devDependencies: Vite already bundled them into public/assets.
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force \
  && mkdir -p storage/uploads && chown node:node storage/uploads
USER node
EXPOSE 3333
# Migrations run before the app takes visitors; a failed one fails the deploy.
CMD ["sh", "-c", "node ace migration:run --force && node bin/server.js"]
