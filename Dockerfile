FROM node:20-alpine

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./
COPY backend/package*.json ./backend/

# Install backend dependencies
RUN cd backend && npm install --omit=dev

# Copy the rest of the application code (including pre-built frontend/dist)
COPY . .

# Set environment
ENV NODE_ENV=production
ENV PORT=7860

# Expose default Hugging Face Spaces port
EXPOSE 7860

# Start server
CMD ["node", "backend/server.js"]
