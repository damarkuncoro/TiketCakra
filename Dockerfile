# Stage 1: Build
FROM node:18-alpine AS  builder

WORKDIR /app

RUN apk add --no-cache libc6-compat python3 make g++

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm prisma generate
RUN pnpm build

# Stage 2: Production
FROM node:18-alpine AS production

WORKDIR /app

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/prisma ./prisma

COPY .env.example .env

# Generate Prisma client in production stage
RUN pnpm prisma generate

RUN addgroup -g 1001 -S nodejs \
 && adduser -S tiketcakra -u 1001 \
 && chown -R tiketcakra:nodejs /app

USER tiketcakra

EXPOSE 3000
EXPOSE 5173

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

CMD ["pnpm", "start"]
