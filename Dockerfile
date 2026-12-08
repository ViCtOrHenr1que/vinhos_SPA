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
# Imagem oficial do nginx, variante "slim": só o nginx, sem módulos extras (XML, imagens,
# JavaScript) e as bibliotecas que eles trazem. Menos pacotes = menos vulnerabilidades.
FROM nginx:1.30-alpine-slim@sha256:e9eaa7298465eab06d618c51556fdcf3fb5061f9ff40bd28ee898fbd7ee7f900 AS runtime

LABEL org.opencontainers.image.title="Taça & Terroir" \
      org.opencontainers.image.description="SPA do bar de vinhos Taça & Terroir servida pelo nginx"

# Aplica as correções de segurança do Alpine publicadas depois da imagem base
# (o nginx continua na versão fixada pela imagem) e entrega ao usuário nginx o
# diretório de cache, o único fora de /tmp em que o nginx pode precisar escrever.
RUN apk upgrade --no-cache \
    && chown -R nginx:nginx /var/cache/nginx

COPY docker/nginx-sem-root.conf /etc/nginx/nginx.conf
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Executa sem privilégios de root (101 = usuário nginx). A porta 8080 não exige root.
USER 101
EXPOSE 8080

# O Docker marca o container como "healthy" ou "unhealthy" consultando /healthz.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --start-interval=2s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
