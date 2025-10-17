# syntax=docker/dockerfile:1

ARG NODE_VERSION=20.19.2

# Use node image for base image
FROM node:${NODE_VERSION}-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install all dependencies (including devDependencies like @angular/cli)
RUN npm ci

# Copy the rest of the source files
COPY . .

# Expose the port for ng serve
EXPOSE 4200

# Run the application in development mode
CMD ["npm", "start", "--", "--host", "0.0.0.0"]
