# ================================
# Stage 1: Build Stage
# ================================
FROM node:22.11.0-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml nx.json ./

RUN npm install -g pnpm
RUN pnpm install 

COPY . .
RUN pnpm nx run backend:build --skip-nx-cache

# ================================
# Stage 2: Production Stage
# ================================
FROM node:22.11.0-alpine AS runner

WORKDIR /app

# Create a system user
RUN addgroup --system backend && adduser --system -G backend backend

# 🔹 FIX: Create the uploads directory BEFORE switching users
RUN mkdir -p /app/uploads && chmod -R 777 /app/uploads

# Switch to non-root user
USER backend

# Copy built application from builder stage
COPY --from=builder /app/dist/apps/backend backend/
COPY --from=builder /app/node_modules ./node_modules

# Copy the .env file from NX structure
#COPY apps/backend/.env backend/

# Set environment variables
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4000

EXPOSE 4000

# Run the backend server
CMD ["node", "backend/main.js"]

