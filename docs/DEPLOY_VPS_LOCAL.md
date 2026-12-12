# Guia Operacional — VPS Local de Produção (FitWork)

Este guia descreve como operar a stack completa da **FitWork** simulando uma VPS de produção isolada via Docker Compose.

## Arquitetura

- **Rede privada (`fitwork-net`):** `postgres`, `keycloak`, `rustfs`, `backend` e `proxy`.
- **Porta exposta no host:** apenas `HTTP_PORT` (padrão `80`) no container `proxy` (Nginx).
- **Roteamento:**
  - `/` → SPA Angular (build de produção com `API_URL=/api`).
  - `/api/*` → encaminhado internamente para `http://backend:8080/*`.
- **Persistência:** volumes Docker `fitwork_pg_data`, `fitwork_keycloak_data` e `fitwork_rustfs_data`.

## 1. Inicialização (Primeira vez)

```bash
bash deploy/scripts/setup-vps.sh
docker compose config
docker compose up -d --build
```

Acesse:
- Loja e Painel Admin: `http://localhost`
- Healthcheck do Back-end via proxy: `http://localhost/api/q/health/ready`

## 2. Credenciais Iniciais do Administrador (Bootstrap)

O realm do Keycloak (`keycloak/fitwork-realm.json`) já cria o usuário administrador inicial automaticamente na primeira inicialização:

- **E-mail:** `admin@fitwork.com`
- **Senha inicial:** `Admin@123`
- **Perfil:** `ADMIN`

> **Importante:** Altere a senha inicial no console administrativo do Keycloak após o primeiro acesso em ambiente real.

## 3. Comandos Operacionais

- **Ver status dos containers e healthchecks:**
  ```bash
  docker compose ps
  ```
- **Acompanhar logs:**
  ```bash
  docker compose logs -f backend proxy keycloak
  ```
- **Atualizar aplicação preservando dados:**
  ```bash
  docker compose up -d --build
  ```
- **Parar serviços sem apagar volumes:**
  ```bash
  docker compose down
  ```

## 4. Backup e Restore do PostgreSQL

- **Gerar backup compactado (`backups/fitwork_YYYYMMDD_HHMMSS.sql.gz`):**
  ```bash
  bash deploy/scripts/backup-db.sh
  ```
- **Restaurar um backup:**
  ```bash
  gunzip -c backups/fitwork_YYYYMMDD_HHMMSS.sql.gz | docker compose exec -T postgres psql -U fitwork -d fitworkdb
  ```

## 5. Modo de Desenvolvimento Local (fora do Docker)

Para rodar `mvn quarkus:dev` e `ng serve` localmente com hot-reload:

```bash
docker compose -f docker-compose.dev.yml up -d
```

## 6. Checklist para Migração para VPS na Nuvem (HTTPS)

1. Apontar o domínio (ex.: `fitwork.seudominio.com`) para o IP público da VPS.
2. Configurar terminação TLS/HTTPS (Certbot/Let's Encrypt ou Cloudflare/Traefik) na frente do Nginx.
3. Ajustar no `.env` da VPS:
   - `AUTH_COOKIE_SECURE=true`
   - `CORS_ORIGINS=https://fitwork.seudominio.com`
4. Configurar firewall (`ufw`/`iptables`) liberando apenas portas `22`, `80` e `443`.
5. Agendar `deploy/scripts/backup-db.sh` via `cron`.
