# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sobre o projeto

Portfólio pessoal de Gabriel Reverso Pereira: uma landing page única (single-page) construída com **Next.js 15 (App Router)**, **React 19**, **TypeScript** e **Tailwind CSS**. O site é publicado na **Vercel** em `https://gabrielreverso.dev.br` (na raiz, sem basePath). A página inicial é gerada de forma estática no build, mas o projeto **não** usa mais `output: "export"`: o admin do conteúdo (Keystatic) precisa de rotas de servidor. A versão original, feita à mão, fica arquivada na branch `old` e na tag `v1-original`, publicada no GitHub Pages (`/portfolio`, com `noindex`).

Não há banco de dados nem backend próprio. As únicas rotas de servidor são as do admin do conteúdo, `/keystatic` e `/api/keystatic` (Keystatic, login pelo GitHub); o resto é um site de apresentação (seções: Home, Sobre mim, O que eu faço, Projetos, Tecnologias, Minha jornada, Contato).

## Comandos

```bash
pnpm dev      # inicia o servidor de desenvolvimento (Next.js + Turbopack) em http://localhost:3000
pnpm build    # gera o build de produção (precisa das variáveis do Keystatic; ver "Conteúdo editável")
pnpm start    # serve o build de produção (next start)
pnpm lint     # roda o next lint
```

O gerenciador de pacotes do projeto é o **pnpm** (fixado via `packageManager` em `package.json`). Não use `npm`/`yarn` para instalar ou atualizar dependências — isso geraria um `package-lock.json`/`yarn.lock` divergente do `pnpm-lock.yaml`.

Não existe framework de testes (sem Jest/Vitest/Testing Library). A única verificação automática são os testes das funções puras (links seguros e datas da jornada), em `tests/*.test.mjs`, rodados com `node --test "tests/*.test.mjs"` (Node 22). Fora isso, valide com `npx tsc --noEmit`, build e navegador — não invente outros comandos de teste.

O deploy é automático na Vercel: push em `master` publica em produção (`gabrielreverso.dev.br`) e as demais branches geram previews. O workflow `.github/workflows/deploy.yml` (GitHub Pages) deixa de existir na `master` quando esta branch for mergeada; ele continua só na branch `old`, que publica a versão antiga.

## Arquitetura

### Composição de página única

`src/app/page.tsx` é o único "route" real do site: um componente de **servidor** que lê o conteúdo do CMS (`content/load.ts`) e o entrega por props ao `HomePage.tsx` (cliente), que empilha as seções, nesta ordem: `Header → MainSection → AboutMe → Services → Projects → Technologies → Journey → Contact → Footer`. Cada seção vive em `src/app/sections/` e é responsável por uma parte visível da página (a navegação do Header rola até as âncoras `#home`, `#about-me`, `#services`, `#projects`, `#technologies`, `#journey`, `#contact`).

`src/app/layout.tsx` concentra `metadata`/`viewport` (SEO, OpenGraph, Twitter card) e carrega as fontes Geist e o CSS global (`globals.css` + ícones Fontello). O endereço público vem de `utils/site.ts` (`SITE_URL`), usado no `metadata`, em `robots.ts` e em `sitemap.ts`. O favicon é `public/favicon.svg`, ligado no `layout.tsx`; os candidatos ficam em `public/favicons/` — para trocar, copie um deles por cima de `public/favicon.svg`.

### Estado global mínimo com Zustand

`src/app/stores/headerAnchorStore.ts` é a única store (Zustand), guardando `activeAnchor` — qual seção está visível no momento, usada para destacar o link ativo no `Header`. O padrão para popular essa store: cada seção chama o hook `useHeaderAnchor("nome-da-secao")` (`utils/hooks/UseHeaderAnchor.ts`) e põe a ref devolvida no elemento raiz. O hook registra a seção num mapa compartilhado; um único ScrollTrigger (página inteira) recalcula a seção ativa pela **posição**: vale a que cruza a linha central da tela e, se mais de uma cruza (cenas fixas e o "Sobre mim" se sobrepõem às vizinhas), a que começa mais abaixo. Assim os saltos rápidos pelo menu terminam sempre na seção certa. Ao adicionar uma nova seção que deve aparecer na navegação, siga esse mesmo padrão (hook + ref no elemento raiz da seção).

### Estrutura de pastas (`src/app/`)

- `sections/` — uma seção grande por arquivo/área da página (Header, MainSection, AboutMe, Services, Projects, Technologies, Journey, Contact, Footer).
- `components/` — componentes reutilizáveis usados pelas seções (ex.: `ProjectModal`, `JourneyModal`, `SpaceCanvas`, `SmoothScroll`, `ScrollProgress`, `TechMarquee`, `Timeline` (a trajetória de missão da "Minha jornada": sonda percorrendo uma curva em SVG, uma estação por item, faixas para os períodos longos ou em andamento e relógio do ano; a curva vem de `components/timeline/trajectory.ts` e o eixo (datas → posição, espaço mínimo entre estações, raias das faixas) de `components/timeline/axis.ts`; as faixas são desvios da curva desenhados em pixels do trilho por `components/timeline/band.ts`: saem da estação, correm abaixo e voltam à curva no fim; ao passar o mouse, mostram o rótulo do item e destacam o card), sistema solar do "Sobre mim" em `components/system/` (`HomeSystem`: estrela e planetas em órbitas elípticas de `orbits.ts`, desenhados em ordem de profundidade; o planeta de casa é o mesmo que vira o planeta do "O que eu faço", trocado num único ponto, `SWAP_POINT`), observatório de Projetos em `components/observatory/` (`ProjectObservatory`: no desktop o céu escurece e uma `TelescopeLens` percorre os astros na rolagem, descobrindo um a um até o panorama; no celular, uma mini-lente por astro; `ProjectAstro` é o botão que abre o modal), planeta da seção "O que eu faço" em `components/planet/` (tipos em `services.ts` e dados em `content/services.yaml`, com a posição de cada estação calculada por `stationFor` em `content/services/`; `ServicePlanet` em SVG com projeção ortográfica real: continentes, meridianos e estações em longitude/latitude reprojetados a cada quadro por `createPlanetRotator`; cada estação acende junto com o painel do seu serviço; ícones em `ServiceGlyph`), buraco negro do Contato em `components/blackhole/` (`BlackHole` mostra uma ilustração SVG estática e só carrega o `BlackHoleCanvas` em WebGL puro via `next/dynamic` quando o visitante se aproxima; sem WebGL, com GPU lenta ou movimento reduzido, fica o SVG; com mouse, o conjunto acompanha o ponteiro em paralaxe; `WormholeLink` é o "Voltar ao início": um `<a href="#home">` real que, com movimento, mergulha no buraco negro com as estrelas girando em espiral (`space.swirl`), atravessa um túnel de anéis, salta ao topo no escuro e sai no hero em hiperespaço, que desacelera até o repouso), `AmbientSound` (botão fixo no canto inferior direito que liga um loop espacial bem baixo em Web Audio, `public/audio/contemplation.mp3`, CC0; começa desligado, baixa a faixa só ao ligar e lembra a escolha em `localStorage`; fica fora do `SmoothScroll`, como o header), carrossel Embla de certificados em `components/carousel/` — dados em `certificate-array.ts`, exibido dentro da seção Minha jornada, sem autoplay, cada certificado abre em tamanho real).
- `components/shared/` — componentes genéricos de UI reaproveitados em várias seções (`FontelloIcon`, `LogoLink`, `BackgroundShape`, `ExternalLink`, `ActionLink`, `MorphDialog`, `RichText`). `ActionLink` é o botão de ação padrão (`<a>` real, variantes `primary`/`secondary`, opções `external`, `download` e `glow`): use uma única ação `primary` por bloco. As formas de `BackgroundShape` são exclusivas do hero; nas demais seções a decoração vem do próprio universo (estrelas, órbitas, planetas). **Antes de criar um componente novo, verifique se algo em `components/shared/` ou `components/` já resolve o caso.**
- `stores/` — stores Zustand.
- `utils/hooks/` — hooks customizados (prefixo `use`/`Use`, um hook por arquivo).
- `utils/site.ts` — `SITE_URL`, o endereço público do site.
- `utils/gsap.ts` — ponto único de importação do GSAP: registra `useGSAP`, `ScrollTrigger`, `ScrollSmoother`, `Flip` e `SplitText` uma vez. Importe `gsap`/plugins sempre daqui.
- `utils/softPin.ts` — suaviza a entrada e a saída das cenas fixas: os filhos diretos do palco desaceleram ao entrar no pin e aceleram ao sair, com a velocidade casada com a da rolagem. Toda cena com `pin` usa `trigger: <section>`, `pin: palco` e chama `softPin(scrollTrigger, palco)`; não use `anticipatePin` (com o ScrollSmoother ele causa um salto).
- `utils/space.ts` — estado da "câmera" do céu (`warp`, `darkness`, `converge`, `scrollBoost`, `singularity` — aproximação do buraco negro, lida pelo shader; `observe` — escurecimento do céu durante o observatório de Projetos; `swirl` — espiral das estrelas e aceleração do disco no buraco de minhoca; quem anima `observe`/`swirl` os devolve a 0), animado pelas cenas e lido pelo `SpaceCanvas` a cada quadro. A dobra espacial (`warp` > 0) e o empurrão da rolagem são exclusivos do hero; depois dele o céu fica calmo (deriva lenta, estrelas mais apagadas).
- `content/projects/` — os projetos como dados editáveis, um arquivo por projeto (ver "Modal de projetos").
- `assets/` — imagens (`.webp`), SVGs de logos (`assets/logos/`), imagens de projetos (`assets/projects/`), certificados (`assets/certificates/`) e a fonte de ícones Fontello (`assets/fontello/`).

### Navegação e links

**Navegação e links são sempre elementos reais**: âncoras internas com `<a href="#secao">`, links externos com o componente `ExternalLink` (nova aba + `noopener noreferrer`), e-mail com `<a href="mailto:...">` e currículo com `<a href download>`. Não use `<span>`/`<p>`/`<div>` com `onClick` para navegar — isso quebra teclado e leitores de tela.

### Padrão dos hooks (`utils/hooks/`)

Hooks recebem parâmetros simples e retornam valor(es) primitivos, tupla ou objeto — ex.: `useHeaderAnchor(anchor)` retorna a ref do elemento raiz; `useReducedMotion()` retorna `boolean`. `UseMobile` usa `react-device-detect` (`isMobile`) para simplificar comportamento em mobile. JSDoc curto acima de cada hook explicando parâmetros e retorno é o padrão já estabelecido — mantenha ao criar novos hooks.

### Imagens e assets estáticos

Como as imagens ainda não passam pelo otimizador (`images.unoptimized: true` até a fase 3 do CMS), imagens são importadas via `require("../assets/...")` e renderizadas com `next/image` sempre com a prop `unoptimized`. Logos de tecnologia ficam centralizados em um mapa (`logoMap` dentro de `LogoLink.tsx`, tipado `Record<LogoName, …>`), e a lista de nomes e os rótulos vivem em `content/technologies/logos.ts` (`LOGO_NAMES`, `LOGO_LABELS`), a mesma lista que o admin oferece — ao adicionar uma nova tecnologia, adicione o SVG em `assets/logos/`, o nome em `LOGO_NAMES`, o rótulo em `LOGO_LABELS` e a entrada no `logoMap` (o `tsc` acusa se faltar uma).

### Conteúdo editável e modais (projetos e jornada)

Cada projeto é um arquivo de dados em `content/projects/` (tipos em `types.ts`, pensado para um futuro CMS): fatos (nome, chamada, plataforma, stack, equipe, prêmio, links), capa (imagem, fundo, recorte) e o corpo do modal como uma lista de blocos — `text` (parágrafos, lista e imagem opcional ao lado, tamanho `sm`/`md`/`lg`), `gallery` (imagens em retrato ou paisagem) e `video` (YouTube). No texto, `*Nome*` destaca e `[texto](url)` vira link. `content/projects/index.ts` define a ordem e gera o catálogo (`GR-01`, `GR-02`…). A seção `Projects` renderiza `ProjectObservatory` e abre o `ProjectModal`, que usa o `MorphDialog` (`components/shared/`: `<dialog>` nativo com Esc, clique fora e retorno de foco nativos, que cresce a partir do elemento clicado) e mostra a faixa de fatos e desenha os blocos de forma genérica. Ao adicionar um novo projeto: crie o arquivo de dados e inclua-o na lista de `index.ts` — nenhum componente muda; a lente e o panorama se ajustam à quantidade.

A **jornada** (formação e trabalhos) já é editada pelo admin (ver abaixo): um arquivo YAML por item em `content/journey/` (tipos em `src/app/content/journey/types.ts`): tipo (`academic`/`job`), título, papel, local, início e fim (`"AAAA"` ou `"AAAA-MM"`; sem fim = em andamento, com a etiqueta "atual"), resumo do card e, opcionalmente, `details`, `highlights`, `stack` e `links` (com as mesmas marcações do `RichText`). `content/load.ts` lê os itens e `content/journey/index.ts` os ordena pelo início; a quantidade é livre. Itens com detalhes ganham o "Ver mais" no card, que abre o `JourneyModal` (também sobre o `MorphDialog`). Períodos de 1,5 ano ou mais, ou em andamento, viram faixa na trajetória, então um trabalho feito durante a graduação aparece dentro da faixa dela. Ao adicionar um item: crie-o pelo admin (ou um YAML novo em `content/journey/`).

### Admin do conteúdo (Keystatic)

O conteúdo editável vive em `content/` (raiz do repo, YAML) e é lido no servidor, no build, por `src/app/content/load.ts`. Hoje estão no admin: **Jornada** (`content/journey/*.yaml`), **Contato e links** (`content/contact.yaml`: e-mail, LinkedIn, GitHub e caminho do currículo, que alimentam hero, "Sobre mim", Projetos e Contato), **O que eu faço** (`content/services.yaml`) e **Tecnologias** (`content/technologies.yaml`). Projetos, Certificados e o PDF do currículo entram na próxima fase.

**Serviços e tecnologias** são conjuntos únicos com listas que o admin reordena (a ordem do admin é a da página, sem campo de ordem). Serviços: título, ícone (um dos 4 de `ServiceGlyph`), descrição, stack e projetos (texto livre; vazio esconde a linha "Em projetos como…"), em quantidade livre (mínimo 1). A posição da estação no planeta **não é editável**: `stationFor(i, n)` distribui as longitudes por igual (a primeira em 20°) e repete as latitudes `18, 6, 32, 12`, sempre entre 6° e 34°. Tecnologias: `main` (faixa principal, mínimo 1) e `others` (divididas em até duas faixas por `splitRows`), cada item com `logo` (escolhido entre `LOGO_NAMES`, sem repetir no conjunto) e `link` https. O build quebra, com o item e o campo na mensagem, se um logo ou ícone não existir, se um logo se repetir ou se um link não for https.

- A estrutura dos campos e as regras de formato estão em `keystatic.config.ts`. O admin fica em `/keystatic`; em `pnpm dev` ele grava direto nos arquivos locais; em produção entra com o login do GitHub e cada salvamento vira um commit na `master` (a Vercel republica sozinha).
- **O build precisa das variáveis** `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` e `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` (na Vercel, em Production e Preview; as três primeiras como sensíveis). Para validar um build local, passe valores de mentira na linha de comando; nunca coloque segredos no repositório.
- **Segurança:** conteúdo vindo do CMS não é confiável. Todo link passa por `utils/safeUrl.ts` (só `https:` e `mailto:`); texto é renderizado pelo React (sem `dangerouslySetInnerHTML`). Conteúdo inválido (data fora do formato, link inseguro, e-mail ou PDF fora do padrão) derruba o build, com o item e o campo na mensagem, e a Vercel mantém a versão anterior. As rotas do admin e da API têm `noindex`, `X-Frame-Options: DENY`, `no-store` e ficam fora do `robots`. Quem pode editar é só quem tem acesso de escrita ao repositório.

## Padrões de código

- **TypeScript estrito** (`strict: true`), sem `any` — props sempre tipadas via `interface Props`.
- Componentes React: `export default function NomeDoComponente(...)`, sempre com PascalCase, um componente principal por arquivo.
- Componentes com interatividade no browser (estado, hooks de efeito, listeners) começam com `"use client"`.
- Estilização é feita quase exclusivamente com **classes utilitárias Tailwind** direto no JSX; CSS customizado (`globals.css`, `embla.css`, `scrollAnimation.css`) é reservado para efeitos que o Tailwind não cobre bem (ex.: `animated-shadow` com gradiente cônico animado via `@property --angle`).
- Todo o movimento usa **GSAP** (o AOS foi removido). A página é um "filme" em cenas: cada seção monta a própria coreografia com `useGSAP` + `gsap.matchMedia()` em três perfis (desktop ≥1024px, celular, `prefers-reduced-motion`), com ScrollTrigger em `scrub` e `pin` nas cenas longas. O `SpaceCanvas` (céu fixo, único) fica fora do `SmoothScroll` (ScrollSmoother, só desktop), assim como o header. Regras: conteúdo sempre legível ao fim da cena e visível sem JS; só decoração pode começar oculta; não use `overwrite: true` em tweens do objeto `space` (mata as tweens das cenas — use `"auto"`); a ref de um elemento pai ainda não existe no efeito do filho — use `closest()` (ex.: `data-observatory-stage`, `data-timeline-stage`).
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
7. **Servidores e navegador: só derrube o que você mesmo abriu.**
   - **Servidor de dev:** antes de subir um, verifique se a porta já está em uso. Se estiver (servidor meu), **reutilize-o e nunca o derrube**. Ao encerrar, pare apenas o processo que você iniciou naquela sessão, identificado pelo PID ou pela tarefa em segundo plano, nunca "qualquer processo na porta 3000".
   - **Playwright:** ao terminar uma validação, feche as abas **e o navegador do Playwright** (`browser_close`), não só as abas.
