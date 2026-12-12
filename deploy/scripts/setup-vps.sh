#!/usr/bin/env bash
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$RAIZ"

echo "[1/4] Verificando pre-requisitos (Docker Compose e OpenSSL)..."
if ! docker compose version >/dev/null 2>&1; then
  echo "Erro: 'docker compose' nao encontrado." >&2
  exit 1
fi

OPENSSL_BIN="$(command -v openssl || true)"
if [ -z "$OPENSSL_BIN" ] && [ -x "/c/Program Files/Git/usr/bin/openssl.exe" ]; then
  OPENSSL_BIN="/c/Program Files/Git/usr/bin/openssl.exe"
fi
if [ -z "$OPENSSL_BIN" ]; then
  echo "Erro: 'openssl' nao encontrado." >&2
  exit 1
fi

gerar_segredo() {
  "$OPENSSL_BIN" rand -hex 24
}

echo "[2/4] Preparando diretorios de segredos e backups..."
mkdir -p "$RAIZ/deploy/secrets" "$RAIZ/backups"

if [ ! -f "$RAIZ/.env" ]; then
  echo "[3/4] Gerando arquivo .env com senhas aleatorias..."
  DB_PASS="$(gerar_segredo)"
  KC_ADMIN_PASS="$(gerar_segredo)"
  KC_CLIENT_SECRET="$(gerar_segredo)"
  S3_PASS="$(gerar_segredo)"

  cat > "$RAIZ/.env" <<EOF
HTTP_PORT=80

DB_NAME=fitworkdb
DB_USER=fitwork
DB_PASSWORD=${DB_PASS}

KEYCLOAK_ADMIN_USER=admin
KEYCLOAK_ADMIN_PASSWORD=${KC_ADMIN_PASS}
KEYCLOAK_URL=http://keycloak:8080
KEYCLOAK_REALM=fitwork
KEYCLOAK_CLIENT_ID=fitwork-backend
KEYCLOAK_CLIENT_SECRET=${KC_CLIENT_SECRET}

AUTH_COOKIE_SECURE=false
CORS_ORIGINS=http://localhost

S3_ENDPOINT=http://rustfs:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=fitwork
S3_SECRET_KEY=${S3_PASS}
S3_BUCKET=fitwork-arquivos
EOF
  chmod 600 "$RAIZ/.env" || true
else
  echo "[3/4] .env ja existe; preservando configuracoes atuais."
fi

echo "[4/4] Verificando chaves RSA PKCS#8 e segredo interno..."
PRIV_PEM="$RAIZ/deploy/secrets/fitwork_rsa_private.pem"
PUB_PEM="$RAIZ/deploy/secrets/fitwork_rsa_public.pem"
INT_SECRET="$RAIZ/deploy/secrets/fitwork_internal_secret.txt"

if [ ! -f "$PRIV_PEM" ] || [ ! -f "$PUB_PEM" ]; then
  TMP_KEY="$RAIZ/deploy/secrets/.tmp_rsa.pem"
  "$OPENSSL_BIN" genrsa -out "$TMP_KEY" 2048 >/dev/null 2>&1
  "$OPENSSL_BIN" pkcs8 -topk8 -inform PEM -outform PEM -nocrypt -in "$TMP_KEY" -out "$PRIV_PEM"
  "$OPENSSL_BIN" rsa -in "$TMP_KEY" -pubout -out "$PUB_PEM" >/dev/null 2>&1
  rm -f "$TMP_KEY"
  chmod 600 "$PRIV_PEM" || true
  chmod 644 "$PUB_PEM" || true
fi

if [ ! -f "$INT_SECRET" ]; then
  gerar_segredo > "$INT_SECRET"
  chmod 600 "$INT_SECRET" || true
fi

echo "Setup da VPS local concluido com sucesso."
