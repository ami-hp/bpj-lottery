FROM node:22-bookworm-slim AS base

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma7.config.ts ./
ENV DATABASE_URL=file:/tmp/weekly-spin-build.db
RUN npm run db:generate

FROM dependencies AS builder

COPY . .
ENV NODE_ENV=production
RUN npm run db:deploy && npm run build

FROM dependencies AS migrator

ENV NODE_ENV=production
RUN mkdir -p /app/data && chown node:node /app/data
USER node
CMD ["npm", "run", "db:deploy"]

FROM base AS runner

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN apt-get update \
    && apt-get install -y --no-install-recommends libstdc++6 \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /app/data \
    && chown node:node /app/data

COPY --from=builder --chown=node:node /app/.next/standalone ./

USER node
EXPOSE 3000
CMD ["node", "server.js"]