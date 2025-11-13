# syntax=docker/dockerfile:1.4
ARG NODE_VERSION=18.17.0
FROM node:${NODE_VERSION}-alpine AS base

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy Next.js configuration files
COPY tsconfig.json next.config.js ./

# Copy nested submodule and source code
COPY externals/ ./externals/
COPY pages/ ./pages/

#########################################
# Build stage
# Compile Next.js application with TypeScript
#########################################
FROM base AS build

# Build the Next.js application
RUN npm run build

#########################################
# Development stage
#########################################
FROM base AS dev

EXPOSE 3000
CMD ["npm", "run", "dev"]

#########################################
# Production stage
#########################################
FROM node:${NODE_VERSION}-alpine AS production
WORKDIR /app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production

# Copy built application from build stage
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.js ./

# Copy externals directory for runtime access
COPY --from=build /app/externals ./externals

EXPOSE 3000
CMD ["npm", "run", "start"]
