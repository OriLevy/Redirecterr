FROM oven/bun:1-alpine AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1-alpine
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY server/ ./server/
COPY --from=builder /app/dist ./dist
COPY config.json ./
ENV PORT=3000
EXPOSE 3000
CMD ["bun", "run", "server/index.ts"]
