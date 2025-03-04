# Use Bun official image as base
FROM oven/bun:latest as build

# Set the working directory inside the container
WORKDIR /app

# Copy the package files and lock files
COPY package.json bun.lockb ./

# Install dependencies using Bun
RUN bun install

# Copy the entire application source code
COPY . .

# Build the application
RUN bun run build

# Production image
FROM nginx:alpine

# Set the working directory for nginx
WORKDIR /usr/share/nginx/html

# Remove the default nginx static files
RUN rm -rf ./*

# Copy built files from the build stage
COPY --from=build /app/dist .

# Copy custom nginx configuration if needed
# COPY nginx.conf /etc/nginx/nginx.conf

# Expose the port nginx will serve on
EXPOSE 80

# Start nginx when the container starts
CMD ["nginx", "-g", "daemon off;"]
