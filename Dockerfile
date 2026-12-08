# syntax=docker/dockerfile:1

# Imagem da Taça & Terroir: build da SPA com Node e publicação com nginx.
# As imagens base são fixadas por digest (cadeia de suprimentos); o Dependabot as atualiza.

# ---------- Estágio 1: build ----------
# Mesma versão de Node do CI (.nvmrc). Este estágio não vai para a imagem final.
FROM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694 AS build
WORKDIR /app

# Dependências primeiro: esta camada só é refeita quando o package.json ou o lockfile mudam.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# Commit que originou a imagem, gravado no version.json e exibido no rodapé.
ARG APP_COMMIT=docker
ENV APP_COMMIT=${APP_COMMIT}
RUN npm run build

# ---------- Estágio 2: execução ----------
# Somente o nginx e os arquivos estáticos de dist/: sem Node, código-fonte ou node_modules.
# A variante "unprivileged" executa o nginx como usuário comum (não root), na porta 8080.
FROM nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime

LABEL org.opencontainers.image.title="Taça & Terroir" \
      org.opencontainers.image.description="SPA do bar de vinhos Taça & Terroir servida pelo nginx" \
      org.opencontainers.image.licenses="MIT"

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

# O Docker marca o container como "healthy" ou "unhealthy" consultando /healthz.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --start-interval=2s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
