# Plano de Ajustes 01 — Refinamento Visual, UX e Conversão da FitWork

Este plano consolida os 12 ajustes solicitados sobre a primeira entrega do redesign da FitWork, focando em autoridade visual, estabilidade de layout, interação e conversão.

---

## 1. Tipografia de Credibilidade, Confiança e Exclusividade
- **Inspiração:** *Transparent Labs, Myprotein, Growth Supplements e Integralmedica*.
- **Stack tipográfica:**
  - **Display & Títulos:** `Plus Jakarta Sans` ou `Montserrat` (pesos `700` e `800`, `letter-spacing: -0.02em`) para passar autoridade clínica e esportiva.
  - **Corpo & Labels:** `DM Sans` ou `Inter` (`400`, `500`, `600`) para leitura limpa em tabelas nutricionais, preços e filtros.
- **Arquivos:** [index.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/index.html) (Google Fonts + `tailwind.config.theme.extend.fontFamily`) e [styles.css](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/styles.css).

---

## 2. Separador 1 Rotativo e Gerenciável pelo Administrador (Estilo `drinkag1.com`)
- **Comportamento:**
  - Altura fixa (`h-10` / `40px`) e `overflow-hidden` para impedir qualquer quebra de responsividade horizontal.
  - Frases alternam automaticamente (carrossel/fade ou ticker horizontal suave) sem alterar as dimensões da faixa.
- **Gestão Administrativa:**
  - Nova entidade/endpoint no back-end (`AvisoSeparador`: `texto` com limite máximo de **90 caracteres**, `linkDestino`, `ordem`, `ativo`) + CRUD em `/admin/avisos` (ou aba dedicada em `/admin/banners`).
  - O administrador define **quais frases** e **quantas frases** ficam ativas na rotação.
- **Arquivos:** novo recurso REST no back-end + seção superior de [loja-home.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/loja-home/loja-home.html).

---

## 3. Submenus das Categorias em Lista Vertical de Texto Limpo
- **Abas:** *Em Alta, Proteínas, Suplementos, Vitaminas, Barras, Snacks & Alimentos, Colabs*.
- **Ajuste:** Substituir os chips/botões horizontais no dropdown do mega-menu por uma **lista vertical em texto simples** (`flex flex-col gap-1.5`), com hover sutil (sublinhado/mudança de cor), sem borda ou preenchimento de botão.
- **Arquivo:** [loja-layout.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/loja-layout/loja-layout.html).

---

## 4. Banner Full-Width com Altura Fixa
- **Ajuste:** Definir altura fixa responsiva consistente em todos os slides do banner (`h-[280px] sm:h-[320px] md:h-[360px]`), com `overflow-hidden` e `line-clamp` no título/subtítulo para evitar qualquer *layout shift* vertical ao trocar de slide no carrossel.
- **Arquivo:** [loja-home.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/loja-home/loja-home.html).

---

## 5. Separador Abaixo do Banner Mais Discreto
- **Ajuste:**
  - Reduzir a altura vertical (`py-2.5` em vez de `py-4`) e o tamanho dos ícones (`text-[18px]`).
  - Aplicar paleta de menor contraste (`bg-surface` ou `bg-surface-container-low` com texto `text-on-surface-variant/75` e ícones `text-primary/70`) para não competir com o banner e a seção interativa.
- **Arquivo:** [loja-home.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/loja-home/loja-home.html).

---

## 6. Seção "Recomendação Inteligente" — Layout, Botões Maiores e Degradê Temático
- **Estrutura à esquerda:**
  - Bloco de texto ("Qual o seu objetivo hoje?") fixado no **topo à esquerda** (`items-start justify-start`).
  - **4 botões maiores** (`min-h-[88px]`) ocupando o espaço livre em grid `2x2`.
  - **Interação:** ao passar o mouse (`hover`), o botão expande discretamente (`hover:scale-[1.03]`).
  - **Arte em degradê:** cada botão possui uma imagem de fundo sutil representando o objetivo (*Ganho de Massa, Emagrecimento, Energia, Recuperação*) mesclada com degradê escuro (`linear-gradient(135deg, rgba(6,40,23,0.92), rgba(11,61,36,0.72))`), mantendo o foco absoluto na legibilidade do texto.

---

## 7. Quadro de Perfis Recomendados — Menos Poluição Visual
- **Ajuste:**
  - Aumentar o espaçamento vertical entre as barras (`gap-6`).
  - Reposicionar o rótulo do nível selecionado (ex.: *Muito / Médio / Pouco*) para fora da extremidade direita poluída — exibindo-o como uma tag sutil abaixo ou alinhada à esquerda do nome do insumo, com escala limpa (`Pouco` · `Médio` · `Muito`) abaixo da barra.

---

## 8. Mini-Vitrine com Carrossel de até 3 Páginas
- **Ajuste:**
  - A seção *"Produtos Mais Procurados"* passa a carregar até **9 ou 12 produtos** e exibi-los em um **carrossel paginado de até 3 páginas** (3 ou 4 produtos por página) com setas `<` `>` e indicadores de página (`1 / 3`), transmitindo amplitude de catálogo antes do botão *"Explorar Vitrine Completa"*.

---

## 9. Pacotes Promocionais (Clube FitWork) — Novos Preços e Vantagens Acumulativas
- **Preços atualizados (ordem crescente):**
  1. **Start:** **R\$ 59,90/mês** (+R\$ 10,00 sobre R\$ 49,90)
  2. **Plus:** **R\$ 99,90/mês**
  3. **Pro:** **R\$ 119,90/mês**
  4. **Elite:** **R\$ 169,90/mês**
- **Vantagens acumulativas:**
  - **Start:** vantagens base (ex.: 2 Barras de Proteína + 1 Doce Proteico + 10% OFF em avulsos).
  - **Plus:** **todas as vantagens do Start** + itens extras próprios (ex.: + 2 Barras, + 1 Pote de Gummies, + Frete Grátis no Clube).
  - **Pro:** **todas as vantagens do Plus** + itens extras próprios (ex.: + 1 Mix de Panqueca Proteica, + 1 Pasta Proteica, + acesso antecipado a sabores).
  - **Elite:** **todas as vantagens anteriores** + itens extras próprios + **1 benefício exclusivo** (ex.: **Brinde Exclusivo: Coqueteleira Inox / Edição Limitada FitWork** + frete expresso grátis).

---

## 10. Seção "Marcas Profissionais" (Inspirada no `br.iherb.com`)
- **Ajuste:** Adicionar abaixo do título *"Marcas Profissionais"* uma descrição editorial de confiança semelhante ao iHerb (ex.: *"Trabalhamos diretamente com laboratórios e marcas líderes em nutrição esportiva, garantindo procedência, laudos de pureza e fórmulas desenvolvidas por especialistas."*), mantendo o carrossel clicável de marcas.

---

## 11. Reordenação do Filtro "Tipo de Proteína" na Vitrine
- **Arquivo:** [catalogo.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/catalogo/catalogo.html)
- **Ajuste:** Mover o bloco de pills **Tipo de Proteína** para o topo da barra lateral (junto aos filtros em formato de pill: *Ofertas & Especiais, Perfil Alimentar, Objetivo*), deixando as listas verticais (*Categorias* e *Marcas*) agrupadas logo abaixo para manter harmonia visual.

---

## 12. Vitrine Mais Larga (4 a 5 Produtos por Linha no Desktop)
- **Arquivo:** [catalogo.html](file:///c:/Users/raphaelocl/Documents/Raphael/Unitins/SistInf/Topicos2/FitWork-mediador/frontend/src/app/components/loja/catalogo/catalogo.html)
- **Ajuste:**
  - Ampliar a largura máxima do container da vitrine (`max-w-[1680px]` ou `w-full px-6 xl:px-10`).
  - Reduzir a proporção da sidebar no desktop grande (`lg:col-span-3 2xl:col-span-2`) e ampliar a coluna principal (`lg:col-span-9 2xl:col-span-10`).
  - Alterar o grid dos cards para `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5`, comportando **4 a 5 produtos enfileirados por linha** com cards mais compactos e responsivos.
