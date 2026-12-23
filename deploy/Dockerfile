# One image for the web and the city: they share lib/ and node_modules.
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG SITE_URL BUILD_SHA
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN SITE_URL=$SITE_URL BUILD_SHA=$BUILD_SHA npx next build && rm -rf .next/cache
USER node
