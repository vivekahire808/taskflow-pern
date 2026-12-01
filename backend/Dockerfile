
FROM node:24-bookworm-slim

# Set production environment
ENV NODE_ENV=production

# Application directory
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev && npm cache clean --force

# Copy application source
COPY --chown=node:node . .

# Run as non-root user
USER node

# Application port
EXPOSE 5000

# Start application
CMD ["npm", "start"]
