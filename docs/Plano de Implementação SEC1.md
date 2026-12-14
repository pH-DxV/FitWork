# Plano de Implementação SEC1 — Segurança, Keycloak, Testes, Performance e Reforço de Fluxos

Este plano consolida as ações de auditoria, endurecimento de segurança, testes automatizados e otimização de performance para toda a plataforma **FitWork** (incluindo as entregas do **NOV1**: Parcerias, Cupons, Clube FitWork, Favoritos, Acessibilidade e Upload de Banners/Produtos), **excluindo escopo de LGPD**.

---

## 1. Endurecimento de Autenticação & Keycloak
- **Segregação de privilégios no `KeycloakHttpGateway`:**
  - Garantir que o fluxo padrão use apenas `service-account-fitwork-backend` com permissões mínimas (`manage-users`, `view-users`, `query-users`, `view-realm`, `realm-admin` restrito ao realm `fitwork`), mantendo o fallback `admin-cli` apenas quando explicitamente habilitado em ambiente controlado.
- **Política de senha e bloqueio de força bruta:**
  - Validar alinhamento entre `fitwork-realm.json` (`bruteForceProtected`, `passwordPolicy`) e validadores do front-end/back-end.
- **Cookies e CORS em produção:**
  - Confirmar `AUTH_COOKIE_SECURE=true` sob HTTPS, `SameSite=Strict` ou `Lax` conforme proxy reverso, e `CORS_ORIGINS` restrito ao domínio oficial.

---

## 2. Segurança de Endpoints & Prevenção de Abusos (Pentest)
- **Cupons e Descontos (`CupomService` / `PedidoServiceImpl`):**
  - Testes negativos garantindo que manipulação de payload no cliente (preço, percentual, múltiplos cupons, cupom expirado/inativo/limite atingido) nunca sobreponha o cálculo do servidor.
  - Controle de concorrência/atomicidade no incremento de `usosAtuais` e `saldoCashback` do parceiro.
- **Anti-IDOR e RBAC:**
  - Auditar `@RolesAllowed` e verificação de titularidade em `ClienteFavoritoResource`, `AssinaturaClubeResource`, `ParceiroResource`, `PedidoResource` e `ClienteResource`.
- **Upload de Imagens (`ProdutoResource` / `BannerDestaqueResource`):**
  - Validar assinatura real (magic bytes) além de `contentType` e tamanho máximo (`5 MB`) antes de persistir no S3/RustFS.

---

## 3. Performance & Consultas N+1
- **Auditoria Hibernate/Panache:**
  - Verificar `@BatchSize`, `JOIN FETCH` e projeções DTO em listagens com alto volume (`ProdutoResource`, `PedidoResource`, `ParceiroResource` com `CupomRepository`, `ClienteFavoritoResource`).
  - Eliminar consultas por item em loops no `ParceiroResource.listarAdmin` (substituir por consulta em lote `idParceiro IN (...)`).
- **Índices no PostgreSQL (`V4__sec1_indices.sql`):**
  - Criar índices para `cupom(id_parceiro)`, `parceiro(status, categoria)`, `assinatura_clube(id_cliente, status)` e `cliente_favorito(id_cliente)`.

---

## 4. Cobertura de Testes Automatizados
- **Back-end (JUnit 5 / QuarkusTest):**
  - Testes unitários dedicados para `CupomService` (regra de maior %, vigência, limite de usos, sugestão única até 20 caracteres, cashback de 5%).
  - Testes de integração para `/cupons/validar`, `/parceiros/solicitacoes`, `/clube/assinar`, `/clientes/me/favoritos` e regra `vitrine=true` vs busca por nome com `estoque=0`.
- **Front-end:**
  - Testes de regressão para fluxo visitante → carrinho → autocadastro → `/pagamento` (com endereço e cupom) e fluxo `/loja/clube` → `/loja/pagamento?tipo=assinatura`.
