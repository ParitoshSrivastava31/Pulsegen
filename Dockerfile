FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY backend/package.json ./backend/package.json

WORKDIR /app/backend
RUN npm install --omit=dev

WORKDIR /app
COPY backend ./backend

ENV NODE_ENV=production

WORKDIR /app/backend
EXPOSE 10000

CMD ["npm", "start"]
