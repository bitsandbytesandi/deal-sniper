# 1. CHOOSE YOUR BASE IMAGE
FROM node:18-alpine

# 2. SET WORKING DIRECTORY
WORKDIR /app

RUN npm install -g pnpm
# 3. COPY PACKAGE FILES
COPY package.json pnpm-lock.yaml ./

# 4. INSTALL DEPENDENCIES
RUN pnpm install --frozen-lockfile

# 5. COPY ALL SOURCE CODE
COPY . .

# 6. BUILD THE APP
RUN pnpm build

# 7. EXPOSE THE PORT
EXPOSE 3001

# 8. START THE APP
CMD ["pnpm", "start"]
