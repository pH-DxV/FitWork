# ---- Estágio 1: Build de Produção Angular ----
FROM node:22-alpine AS build
WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ .
RUN npm run build -- --configuration=production

# ---- Estágio 2: Nginx Proxy Reverso + SPA ----
FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/fitwork-frontend/browser /usr/share/nginx/html

EXPOSE 80
