FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# Prisma config requires a URL during client generation; Compose provides the
# actual runtime URL to the service container.
ENV DATABASE_URL=postgresql://average:average_dev_password@database:5432/average?schema=public
RUN npm run prisma:generate
RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/src/generated ./src/generated

EXPOSE 8001

CMD ["sh", "-c", "npm run prisma:migrate:deploy && npm run start:prod"]
