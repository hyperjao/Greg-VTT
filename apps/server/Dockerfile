# Imagem do servidor. Antes, rode "pnpm build" em apps/server (gera dist/ com tudo empacotado).
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY dist/ ./dist/
COPY migrations/ ./migrations/
USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
