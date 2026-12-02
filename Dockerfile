# PURPOSE: Build Prisma tools and the standalone Next.js runtime with all theme assets.
# INPUTS/OUTPUTS: Project source and the npm lockfile produce Linux container images.
# DEPENDS ON: Node 24, npm, OpenSSL and the Prisma schema.
# USED BY: The app and migrate services in Docker Compose.
# NOTES: Theme files and fonts are bundled from this build context. The runtime uses the node user.
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS tools
COPY prisma7.config.ts ./
COPY prisma ./prisma
COPY scripts/promote-admin.mjs ./scripts/promote-admin.mjs
COPY scripts/seed-preview.mjs ./scripts/seed-preview.mjs
COPY ["src/app/(public)/blog/starter-guides.ts", "./src/app/(public)/blog/starter-guides.ts"]
RUN npm run generate

FROM tools AS development
COPY . .
CMD ["npm", "run", "dev"]

FROM development AS build
RUN npm run build

FROM base AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
