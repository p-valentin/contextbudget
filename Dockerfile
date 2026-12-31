FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src/ ./src/
COPY bin/ ./bin/
ENTRYPOINT ["node", "/app/bin/contextbudget-mcp.mjs"]
