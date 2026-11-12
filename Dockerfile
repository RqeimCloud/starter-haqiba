# Built once per commit; the running machine never builds.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN node ace build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/build ./
RUN npm ci --omit=dev
EXPOSE 3333
# Migrations run before the app takes visitors; a failed one fails the deploy.
CMD ["sh", "-c", "node ace migration:run --force && node bin/server.js"]
