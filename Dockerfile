# syntax=docker/dockerfile:1
# Multi-stage build for the Samarthguru Dhara Next.js site.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Public settings are baked in at build time; server settings are read at runtime.
ARG NEXT_PUBLIC_MEDIA_BASE
ENV NEXT_PUBLIC_MEDIA_BASE=${NEXT_PUBLIC_MEDIA_BASE}
ARG NEXT_PUBLIC_SITE_URL=https://samarthgurudhara.org
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ARG LEGACY_ORIGIN
ENV LEGACY_ORIGIN=${LEGACY_ORIGIN}
ARG NEXT_PUBLIC_WORDPRESS_URL
ENV NEXT_PUBLIC_WORDPRESS_URL=${NEXT_PUBLIC_WORDPRESS_URL}
ARG NEXT_PUBLIC_GA_ID
ENV NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID}
ARG NEXT_PUBLIC_GTM_ID
ENV NEXT_PUBLIC_GTM_ID=${NEXT_PUBLIC_GTM_ID}
ARG NEXT_PUBLIC_GOOGLE_VERIFICATION
ENV NEXT_PUBLIC_GOOGLE_VERIFICATION=${NEXT_PUBLIC_GOOGLE_VERIFICATION}
ARG NOINDEX
ENV NOINDEX=${NOINDEX}
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
# Read again at runtime: pages made or refreshed after the build carry the noindex tag too.
ARG NOINDEX
ENV NOINDEX=${NOINDEX}
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# Cuts the clips that the WhatsApp bot sends (src/lib/whatsapp-clip.ts).
RUN apk add --no-cache ffmpeg
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
# Settings saved from /admin/ (thank-you pages); mounted as a volume so they survive redeploys.
ENV DATA_DIR=/app/data
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/frequently-asked-questions/ > /dev/null || exit 1
CMD ["node", "server.js"]
