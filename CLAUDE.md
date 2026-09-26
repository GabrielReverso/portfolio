# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sobre o projeto

Portfólio pessoal de Gabriel Reverso Pereira: uma landing page única (single-page) construída com **Next.js 15 (App Router)**, **React 19**, **TypeScript** e **Tailwind CSS**. O site é exportado como estático (`output: "export"`) e publicado no **GitHub Pages** via GitHub Actions, sob o basePath `/portfolio` em produção.

Não há backend, API routes, banco de dados ou testes automatizados neste projeto — é um site estático de apresentação (seções: Home, Sobre mim, Tecnologias, Projetos, Currículo, Contato).

## Comandos

```bash
pnpm dev      # inicia o servidor de desenvolvimento (Next.js + Turbopack) em http://localhost:3000
pnpm build    # gera o build de produção (exportação estática para ./out, devido a output: "export")
pnpm start    # serve o build de produção (next start)
pnpm lint     # roda o next lint
```

O gerenciador de pacotes do projeto é o **pnpm** (fixado via `packageManager` em `package.json`). Não use `npm`/`yarn` para instalar ou atualizar dependências — isso geraria um `package-lock.json`/`yarn.lock` divergente do `pnpm-lock.yaml`.

Não existe suite de testes configurada (sem Jest/Vitest/Testing Library) — não invente comandos de teste.

O deploy é automático via GitHub Actions (`.github/workflows/deploy.yml`): a cada push em `master`, o site é buildado (com pnpm) e publicado no GitHub Pages.

## Arquitetura

### Composição de página única

`src/app/page.tsx` é o único "route" real da aplicação e apenas empilha as seções, nesta ordem: `Header → MainSection → AboutMe → Technologies → Projects → Curriculum → Contact → Footer`. Cada seção vive em `src/app/sections/` e é responsável por uma parte visível da página (a navegação do Header rola até as âncoras `#home`, `#about-me`, `#technologies`, `#projects`, `#curriculum`, `#contact`).

`src/app/layout.tsx` concentra `metadata`/`viewport` (SEO, OpenGraph, Twitter card) e carrega as fontes Geist e o CSS global (`globals.css` + ícones Fontello).

### Estado global mínimo com Zustand

`src/app/stores/headerAnchorStore.ts` é a única store (Zustand), guardando `activeAnchor` — qual seção está visível no momento, usada para destacar o link ativo no `Header`. O padrão para popular essa store: cada seção chama o hook `useHeaderAnchor("nome-da-secao")` (`utils/hooks/UseHeaderAnchor.ts`), que por sua vez usa `useIsVisible` (IntersectionObserver, `utils/hooks/UseIsVisible.ts`) para detectar quando a seção entra na viewport e atualizar a store. Ao adicionar uma nova seção que deve aparecer na navegação, siga esse mesmo padrão (hook + ref no elemento raiz da seção).

### Estrutura de pastas (`src/app/`)

- `sections/` — uma seção grande por arquivo/área da página (Header, MainSection, AboutMe, Technologies, Projects, Curriculum, Contact, Footer).
- `components/` — componentes reutilizáveis usados pelas seções (ex.: `ExpandableCard`, `ProjectModal`, `Experience`, `GoToStartShape`, carrossel Embla em `components/carousel/`).
- `components/shared/` — componentes genéricos de UI reaproveitados em várias seções (`FontelloIcon`, `LogoLink`, `BackgroundShape`). **Antes de criar um componente novo, verifique se algo em `components/shared/` ou `components/` já resolve o caso.**
- `stores/` — stores Zustand.
- `utils/hooks/` — hooks customizados (prefixo `use`/`Use`, um hook por arquivo).
- `utils/functions/` — funções utilitárias puras, sem estado (ver padrão abaixo).
- `assets/` — imagens (`.webp`), SVGs de logos (`assets/logos/`), imagens de projetos (`assets/projects/`), certificados (`assets/certificates/`) e a fonte de ícones Fontello (`assets/fontello/`).

### Padrão das funções utilitárias (`utils/functions/`)

`Navigate.ts`, `Download.ts`, `NewTab.ts`, `OpenEmail.ts` seguem todos o mesmo padrão: criam dinamicamente um `<a>`, disparam `.click()` e removem o elemento do DOM. São funções puras (não hooks), com export default, chamadas diretamente em `onClick` a partir dos componentes/seções.

### Padrão dos hooks (`utils/hooks/`)

Hooks recebem parâmetros simples e retornam valor(es) primitivos, tupla ou objeto — ex.: `useIsVisible(options)` retorna `[ref, isVisible]`; `useWindowResize()` retorna `{ width, height }`. Vários hooks (`UseMobile`, `UseMousePosition`, `UseWindow`) usam `react-device-detect` (`isMobile`) para simplificar/desligar comportamento em mobile. JSDoc curto acima de cada hook explicando parâmetros e retorno é o padrão já estabelecido — mantenha ao criar novos hooks.

### Imagens e assets estáticos

Como o build é `output: "export"` com `images.unoptimized: true`, imagens são importadas via `require("../assets/...")` e renderizadas com `next/image` sempre com a prop `unoptimized`. Logos de tecnologia ficam centralizados em um mapa (`logoMap` dentro de `LogoLink.tsx`) chaveado por um union type de nomes — ao adicionar uma nova tecnologia, adicione o SVG em `assets/logos/`, uma entrada no `logoMap` e o novo nome no union type `logoName`.

### Modal de projetos

`ProjectModal.tsx` centraliza o conteúdo detalhado de cada projeto (Codap, Power Beast, Jira, Cardapium, Enciclopet) em componentes internos ao próprio arquivo (`CodapModal`, `PowerBeastModal`, etc.), selecionados por um `switch` sobre a prop `type`. Cada `ExpandableCard` na seção `Projects` chama `setModalVisible(type)` para abrir o modal correto. Ao adicionar um novo projeto: criar uma nova função `XModal()` dentro de `ProjectModal.tsx`, adicionar o `case` no switch, e um novo `ExpandableCard` em `sections/Projects.tsx`.

## Padrões de código

- **TypeScript estrito** (`strict: true`), sem `any` — props sempre tipadas via `interface Props`.
- Componentes React: `export default function NomeDoComponente(...)`, sempre com PascalCase, um componente principal por arquivo.
- Componentes com interatividade no browser (estado, hooks de efeito, listeners) começam com `"use client"`.
- Estilização é feita quase exclusivamente com **classes utilitárias Tailwind** direto no JSX; CSS customizado (`globals.css`, `embla.css`, `scrollAnimation.css`) é reservado para efeitos que o Tailwind não cobre bem (ex.: `animated-shadow` com gradiente cônico animado via `@property --angle`).
- Animações de entrada de seção usam **AOS** (`data-aos="fade"`, `data-aos-delay="..."`), inicializado uma única vez em `page.tsx`.
- Paleta de cores é usada diretamente como valores hex/tailwind (`#0f0c29`, `text-cyan-500`, `text-violet-500`, etc.) — não há um design token/theme centralizado além das variáveis CSS `--background`/`--foreground`/`--gradient-shadow` em `globals.css`.
- Textos de UI são em **português (pt-BR)**.
- Componentes de UI reutilizável (botões, ícones, links de logo, formas de fundo) ficam em `components/shared/`, nunca duplicados dentro de uma seção.

## Regras de operação (obrigatórias)

1. **Nunca leia `.env` ou `.env.production`** sem meu pedido explícito. Mesmo quando eu pedir, pergunte antes se pode realmente acessar o arquivo.
2. **Reutilize componentes existentes.** Antes de criar um componente novo, verifique se já existe um em `components/` ou `components/shared/` que cumpra a função desejada.
3. **Sempre valide/teste com as MCPs/skills relevantes do projeto após qualquer modificação** (ex.: rodar lint/build, ou usar Playwright/skill de execução para conferir visualmente o resultado no navegador).
4. **Não edite, remova ou modifique código sem eu pedir explicitamente.** Se eu pedir para analisar, planejar ou avaliar, isso é literal — apenas leitura/diagnóstico, sem alterar nada.
5. **Nunca faça commit automático.** Só commitar quando eu pedir explicitamente. Antes de enviar (`git push`), sempre confirme comigo se o título e a descrição do commit/PR estão bons. Títulos de commit devem ser claros, resumidos e diretos ao ponto; a descrição deve ser mais detalhada.
6. **Sempre limpe artefatos temporários que não serão mais usados** ao terminar uma tarefa (ex.: `.playwright-mcp/`, capturas de tela, logs, arquivos de rascunho, servidores de dev iniciados só para validação). Código que ficar sem uso após uma mudança (componentes, hooks, classes CSS) também deve ser removido.
