FROM node:18-alpine

# Install system dependencies required by Prisma & Node on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm

# 1. Copy root workspace manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# 2. Copy source code for ALL packages and apps
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

# 3. Install all monorepo dependencies with valid pnpm flag
RUN pnpm install

# 4. Generate Prisma Client binaries
RUN pnpm --filter @deal-sniper/db exec prisma generate || true

EXPOSE 3001

CMD ["pnpm", "--filter", "api", "start"]
