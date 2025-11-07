# syntax=docker/dockerfile:1.4
ARG NODE_VERSION=22.17
FROM node:${NODE_VERSION}-alpine AS base

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .

#########################################
# Build stage (optional)
# Express doesn't "build" but you could run transpilers here
#########################################
FROM base AS build
# For example, if using TypeScript:
# RUN npm run build
# Otherwise this stage just passes files through

#########################################
# Development stage
#########################################
FROM base AS dev
# Install nodemon globally for hot reload
RUN npm install -g nodemon

EXPOSE 3000
CMD ["nodemon", "server.js"]

#########################################
# Production stage
#########################################
FROM node:${NODE_VERSION}-alpine AS production
WORKDIR /app

# Copy only package.json and package-lock.json to install prod deps
COPY package*.json ./
RUN npm install --production

# Copy source code from build stage
COPY --from=build /app ./

EXPOSE 3000
CMD ["node", "server.js"]
