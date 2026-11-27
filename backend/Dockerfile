FROM node:22-bookworm-slim

# System Chromium for the Bengali PDF reports (puppeteer's own download is skipped).
RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium \
  && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_DOWNLOAD=1 \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    NODE_ENV=production

WORKDIR /app

# Dev dependencies stay installed: the server, migrations and seeds all run
# through tsx, since tsc output keeps the "@/..." path aliases unresolved.
COPY package.json package-lock.json ./
RUN npm ci --include=dev && npm cache clean --force

COPY tsconfig.json ./
COPY src ./src
COPY docker-entrypoint.sh ./

# COPY keeps the file permissions from the host. Make sure the "node" user below
# can read the app even if the files there are private to their owner.
RUN chmod -R a+rX package.json package-lock.json tsconfig.json src \
  && chmod a+rx docker-entrypoint.sh

# Uploaded files are written here; docker-compose mounts a volume on it.
RUN mkdir -p /app/uploads && chown node:node /app/uploads
ENV UPLOAD_DIR=/app/uploads

USER node
EXPOSE 4100
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["npx", "tsx", "src/server.ts"]
