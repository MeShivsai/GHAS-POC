# 🚨 INTENTIONAL MISCONFIGURATIONS for GHAS / Trivy container scan demo

# 🚨 Pinning to an old, vulnerable base image (Trivy will flag CVEs here)
FROM node:14.17.0-alpine3.13

# 🚨 Running as root — should use a non-root user
# USER node  <- this is commented out intentionally

WORKDIR /app

# Copy package files
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/
COPY package*.json ./

# Install ALL deps including devDependencies in prod image
# 🚨 Should use --only=production
RUN cd backend && npm install
RUN cd frontend && npm install

# Copy source
COPY . .

# 🚨 Exposing unnecessary ports
EXPOSE 3001 3000 27017 6379

# 🚨 Hardcoded secret in ENV (Secret Scanning / Trivy will flag)
ENV JWT_SECRET="hardcoded-jwt-secret-in-dockerfile-bad"
ENV DB_PASSWORD="SuperSecret123!"
ENV AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
ENV AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"

# Build frontend
RUN cd frontend && npm run build

# 🚨 No health check defined
# HEALTHCHECK --interval=30s --timeout=3s CMD curl -f http://localhost:3001/health || exit 1

CMD ["node", "backend/src/index.js"]
