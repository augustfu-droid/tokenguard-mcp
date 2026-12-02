FROM node:22-slim

WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src

ENV NODE_ENV=production
USER node

ENTRYPOINT ["node", "bin/tokenguard.js", "mcp"]
