# syntax=docker/dockerfile:1

###############################################################################
# Techinika Blog — self-hosted image (Next.js standalone).
#
#   docker build -t techinika-blog \
#     --build-arg NEXT_PUBLIC_API_KEY=your_supabase_anon_key ...
#   docker run -p 3000:3000 --env-file .env techinika-blog
#
# The Cloudflare/OpenNext pipeline is untouched: `next build` only emits
# standalone output when DOCKER_DEPLOY=true (set below).
###############################################################################

FROM node:22-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---- deps: install production+dev packages exactly as lockfile ----
FROM base AS deps
COPY package.json package-lock.json ./
# .npmrc sets legacy-peer-deps=true (also honored by `npm ci`)
RUN npm ci

# ---- builder: compile the Next.js app ----
FROM base AS builder
ENV DOCKER_DEPLOY=true

# NEXT_PUBLIC_* variables are inlined at build time. Defaults match the
# production service endpoints; override any with --build-arg.
ARG NEXT_PUBLIC_PROJECT_URL=https://api.techinika.com
ARG NEXT_PUBLIC_API_KEY
ARG NEXT_PUBLIC_BASE_URL=https://techinika.com
ARG NEXT_PUBLIC_MAIN_APP_URL=https://techinika.com
ARG NEXT_PUBLIC_PAYMENT_URL=https://pay.techinika.com
ARG NEXT_PUBLIC_AI_WORKER_URL=https://ai.api.techinika.com
ARG NEXT_PUBLIC_COMMS_WORKER_URL=https://comms.api.techinika.com
ARG NEXT_PUBLIC_UPLOADS_WORKER_URL=https://uploads.api.techinika.com
ARG NEXT_PUBLIC_LISTMONK_URL=https://newsletter.techinika.com

ENV NEXT_PUBLIC_PROJECT_URL=$NEXT_PUBLIC_PROJECT_URL \
    NEXT_PUBLIC_API_KEY=$NEXT_PUBLIC_API_KEY \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_MAIN_APP_URL=$NEXT_PUBLIC_MAIN_APP_URL \
    NEXT_PUBLIC_PAYMENT_URL=$NEXT_PUBLIC_PAYMENT_URL \
    NEXT_PUBLIC_AI_WORKER_URL=$NEXT_PUBLIC_AI_WORKER_URL \
    NEXT_PUBLIC_COMMS_WORKER_URL=$NEXT_PUBLIC_COMMS_WORKER_URL \
    NEXT_PUBLIC_UPLOADS_WORKER_URL=$NEXT_PUBLIC_UPLOADS_WORKER_URL \
    NEXT_PUBLIC_LISTMONK_URL=$NEXT_PUBLIC_LISTMONK_URL

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Prerendered (SSG) pages query Supabase at build time, so NEXT_PUBLIC_API_KEY
# must be a valid public/anon key when the build runs.
RUN npm run build

# ---- runner: minimal runtime with the standalone server ----
FROM node:22-alpine AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

WORKDIR /app

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# ISR revalidation data and the standalone server's writable state.
# Mount a volume here to keep the ISR cache across container restarts:
#   -v blog_isr_cache:/app/.next/cache
RUN mkdir -p /app/.next/cache && chown -R nextjs:nodejs /app/.next

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok||r.status===304?0:1)).catch(()=>process.exit(1))"

# Server secrets (SUPABASE_SERVICE_ROLE_KEY, WORKER_API_KEY, EMAIL_TO, ...)
# are supplied at runtime via `--env-file` / compose `env_file`.
CMD ["node", "server.js"]