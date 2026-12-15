# FitWork — E-commerce de Suplementos Esportivos

![Java](https://img.shields.io/badge/Java-21-007396?style=for-the-badge&logo=openjdk&logoColor=white)
![Quarkus](https://img.shields.io/badge/Quarkus-3.38.3-4695EB?style=for-the-badge&logo=quarkus&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Keycloak](https://img.shields.io/badge/Keycloak-26.4-4D4D4D?style=for-the-badge&logo=keycloak&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

Plataforma completa de e-commerce para venda de suplementos esportivos e nutrição funcional, com vitrine pública, clube de assinaturas mensal, programa de parceiros com cupons e comissão, checkout completo, cancelamento de pedidos com estorno automático e painel administrativo.

---

## Sumário

- [Funcionalidades Principais](#funcionalidades-principais)
- [Stack Tecnológica](#stack-tecnológica)
- [Estrutura do Repositório](#estrutura-do-repositório)
- [Como Executar](#como-executar)
  - [Modo Desenvolvimento (Local)](#1-modo-desenvolvimento-local)
  - [Modo Produção (Stack Completa Docker)](#2-modo-produção-stack-completa-docker)
- [Credenciais de Teste](#credenciais-de-teste)
- [Testes Automatizados](#testes-automatizados)

---

## Funcionalidades Principais

### Loja & Experiência do Cliente
- **Vitrine & Catálogo**: busca, filtros por categoria/objetivo/marca/sabor, ordenação (incluindo mais procurados), carrossel infinito de destaques, recomendações inteligentes e faixa contínua de avisos no topo.
- **Clube FitWork**: 4 planos mensais (`Start`, `Plus`, `Pro` e `Elite`) centralizados no backend (`PlanoClube`), com troca de plano, cancelamento pelo cliente, descontos reais nas compras (**5% a 20%**) e regras automáticas de frete grátis (padrão a partir de R\$ 120 no `Plus`, padrão sempre grátis no `Pro` e expresso grátis no `Elite`).
- **Checkout & Pedidos**: seleção de múltiplos endereços salvos com consulta de CEP, frete padrão/expresso, pagamento via **Pix (5% OFF)**, **Cartão de Crédito (até 6x)** ou **Boleto**, aplicação de cupons de desconto e histórico completo com linha do tempo.
- **Cancelamento de Pedidos**: o cliente pode cancelar pedidos em `Aguardando pagamento` ou `Pago` informando o motivo; o sistema devolve o estoque, desfaz o uso do cupom e estorna a comissão do parceiro automaticamente.
- **Parceiros & Cupons**: cards de atletas/influenciadores na vitrine com cópia rápida do cupom, solicitação de parceria, aviso de aprovação no perfil e **Painel de Uso do Cupom** para acompanhamento de vendas, comissão de 5% e metas de brindes.
- **Acessibilidade**: botão flutuante fixo com ajuste de tamanho de fonte, **Modo Escuro Suave** e **Alto Contraste**.

### Painel Administrativo (`/admin`)
- Gestão completa de **Produtos**, **Categorias**, **Marcas**, **Sabores**, **Fornecedores**, **Estoque & Lotes** e **Clientes**.
- **Promoções** em massa ou individuais com vigência agendada.
- **Personalização da Loja**: gerenciamento de banners principais e avisos no topo.
- **Parceiros & Cupons**: aprovação/rejeição com badge de notificações pendentes na barra lateral, geração de cupons e registro de pagamento de comissão (5%).
- **Pedidos**: acompanhamento e atualização de status com estorno unificado ao cancelar.

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Backend** | Java 21, Quarkus 3.38.3, Hibernate ORM / Panache, Bean Validation, Flyway |
| **Frontend** | Angular 22 (Standalone Components + Signals), Angular Material, Tailwind CSS, RxJS |
| **Banco de Dados** | PostgreSQL 16 (produção) / banco local em desenvolvimento |
| **Autenticação & Segurança** | Keycloak 26.4 (OAuth 2.0 / OIDC), JWT Bearer + Refresh Token em cookie `HttpOnly` |
| **Armazenamento de Arquivos** | RustFS (Object Storage compatível com S3 via AWS SDK 2) |
| **Infraestrutura** | Docker, Docker Compose e Nginx (proxy reverso em produção) |

---

## Estrutura do Repositório

```text
FitWork/
├── backend/                  # API REST Quarkus (Java 21) + Migrations Flyway (V1..V4)
├── frontend/                 # Aplicação SPA Angular 22
├── deploy/                   # Configurações Nginx e geração de segredos de produção
├── keycloak/                 # Realm fitwork pré-configurado (fitwork-realm.json)
├── docker-compose.dev.yml    # Infraestrutura local de desenvolvimento (Keycloak + RustFS)
└── docker-compose.yml        # Stack completa de produção (Postgres, Keycloak, RustFS, Backend, Proxy)
```

---

## Como Executar

### Pré-requisitos
- **Docker** e **Docker Compose**
- Para rodar em modo desenvolvimento fora do Docker: **Java 21**, **Maven 3.9+** e **Node.js 22+**

### 1. Modo Desenvolvimento (Local)
1. Suba a infraestrutura de apoio (Keycloak na porta `8180` e RustFS nas portas `9000`/`9001`):
   ```bash
   docker compose -p fitwork-dev -f docker-compose.dev.yml up -d
   ```
2. Inicie o backend Quarkus em `backend/`:
   ```bash
   mvn compile quarkus:dev
   ```
3. Inicie o frontend Angular em `frontend/`:
   ```bash
   npm install
   npm start
   ```
4. Acesse a aplicação em `http://localhost:4200`.

### 2. Modo Produção (Stack Completa Docker)
1. Certifique-se de que os serviços do modo dev estão parados e que o arquivo `.env` e os segredos em `deploy/secrets/` estão configurados.
2. Na raiz do projeto, suba todos os containers:
   ```bash
   docker compose up -d --build
   ```
3. Acesse a aplicação em `http://localhost` (porta `80`).

---

## Credenciais de Teste

As contas padrão são importadas automaticamente pelo [keycloak/fitwork-realm.json](keycloak/fitwork-realm.json):

| Perfil | E-mail | Senha |
| :--- | :--- | :--- |
| **Administrador** | `admin@fitwork.com` | `Admin@123` |
| **Cliente (Ana Martins)** | `ana.martins@fitwork.com` | `Cliente@123` |
| **Cliente (Bruno Costa)** | `bruno.costa@fitwork.com` | `Cliente@123` |

*(No ambiente `fitwork-dev`, o console do Keycloak fica em `http://localhost:8180` com usuário `admin` / senha `admin`, e o console do RustFS em `http://localhost:9001` com `fitwork` / `fitwork123`.)*

---

## Testes Automatizados

- **Backend (JUnit 5 / Surefire)**:
  ```bash
  cd backend
  mvn -B test
  ```
- **Frontend (TypeScript & Angular Template Check)**:
  ```bash
  cd frontend
  npx tsc --noEmit -p tsconfig.app.json
  npx ngc -p tsconfig.app.json --noEmit
  ```
