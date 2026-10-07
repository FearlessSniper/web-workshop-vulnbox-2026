FROM node:22-bookworm-slim

WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci
RUN npx playwright install --with-deps chromium
COPY src ./src
COPY public ./public
COPY scripts ./scripts
RUN npm run build && npm prune --omit=dev

ENV PORT=80
ENV NODE_ENV=production
EXPOSE 80
CMD ["node", "dist/src/server.js"]
