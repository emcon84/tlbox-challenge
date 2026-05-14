FROM node:22-alpine

RUN npm install -g pnpm@11.1.2

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

# Fix permissions for eslint cache
RUN mkdir -p /app/node_modules/.cache && chmod 777 /app/node_modules/.cache

COPY . .

EXPOSE 3001

CMD ["pnpm", "start"]