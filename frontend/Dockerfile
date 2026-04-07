FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
# Capture build arg and pass to build stage as env var
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# We need to install serve to deliver the built static assets
RUN npm run build
RUN npm install -g serve

# Cloud Run sets the PORT env variable automatically (default 8080)
ENV PORT=8080

# Serve the static build using port passed by Cloud Run
CMD serve -s dist -l tcp://0.0.0.0:$PORT
