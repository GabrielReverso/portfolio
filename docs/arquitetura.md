# Arquitetura

## Visão geral

Uma landing page única (Next.js 15, App Router, React 19, TypeScript estrito, Tailwind) publicada na Vercel em `https://gabrielreverso.dev.br`, na raiz e sem `basePath`. A página inicial é gerada de forma estática no build. Não há banco de dados nem backend próprio; as únicas rotas de servidor são as do admin do conteúdo (`/keystatic` e `/api/keystatic`).

```
content/*.yaml ──(build, servidor)──▶ content/load.ts ──▶ page.tsx ──props──▶ HomePage.tsx ──▶ seções
       ▲                                                                                      │
 admin Keystatic                                                                       GSAP + SpaceCanvas
```

## Fluxo de dados

1. **`src/app/page.tsx`** (componente de **servidor**) chama os carregadores de `src/app/content/load.ts` (`loadContact`, `loadJourney`, `loadServices`, `loadTechnologies`, `loadCertificates`, `loadProjects`).
2. Cada carregador lê o YAML da raiz `content/`, **valida** tudo (formato, links, arquivos) e devolve objetos tipados. Erro de validação lança com o item e o campo e derruba o build.
3. `page.tsx` entrega os dados por **props** ao `HomePage.tsx` (componente de **cliente**), que empilha as seções e repassa o que cada uma precisa.
4. Os componentes nunca leem arquivos nem importam dados editáveis diretamente; só recebem props.

Imagens do CMS chegam como `StaticImageData` (`src`, `width`, `height`), lidas pelo servidor, então a proporção vem do arquivo e não há salto de layout.

## Composição da página

`HomePage.tsx` empilha, nesta ordem: `Header → MainSection → AboutMe → Services → Projects → Technologies → Journey → Contact → Footer`. O Header e o `SpaceCanvas` (céu fixo) ficam **fora** do `SmoothScroll` (ScrollSmoother, só no desktop). O `AmbientSound` também.

As âncoras do menu são `#home`, `#about-me`, `#services`, `#projects`, `#technologies`, `#journey` e `#contact`.

`layout.tsx` concentra `metadata`/`viewport` (SEO, OpenGraph, Twitter card), as fontes Geist e o CSS global (`globals.css` + ícones Fontello). O endereço público vem de `utils/site.ts` (`SITE_URL`), usado também em `robots.ts` e `sitemap.ts`.

## Estado global

Há uma única store Zustand, `stores/headerAnchorStore.ts`, que guarda `activeAnchor` (a seção visível, usada para destacar o link do menu). Cada seção chama `useHeaderAnchor("nome")` e põe a ref devolvida no elemento raiz. O hook registra a seção num mapa; um único ScrollTrigger para a página inteira recalcula a ativa pela **posição**: vale a que cruza a linha central da tela e, se mais de uma cruza, a que começa mais abaixo (cenas fixas e o "Sobre mim" se sobrepõem às vizinhas). Assim os saltos rápidos pelo menu sempre terminam na seção certa.

Outro estado compartilhado, fora do React, é o objeto `space` (ver [movimento.md](movimento.md)).

## Pastas

```
src/app/
├── page.tsx, HomePage.tsx, layout.tsx, robots.ts, sitemap.ts
├── sections/           uma seção da página por arquivo
├── components/         peças das seções; `shared/` para UI genérica
│   ├── blackhole/      buraco negro do Contato e o "Voltar ao início"
│   ├── carousel/       carrossel Embla de certificados
│   ├── observatory/    observatório de Projetos (lente, astros)
│   ├── planet/         planeta de "O que eu faço"
│   ├── system/         sistema solar do "Sobre mim"
│   ├── timeline/       cálculo puro da trajetória da jornada
│   └── shared/         ActionLink, ExternalLink, MorphDialog, RichText, LogoLink…
├── content/            carregadores e regras puras do conteúdo
│   ├── load.ts         leitura + validação (servidor)
│   ├── files/          validação de imagens e PDFs enviados pelo admin
│   ├── journey|projects|services|technologies/   regras puras de cada conjunto
├── stores/             stores Zustand
├── utils/              gsap.ts, softPin.ts, space.ts, safeUrl.ts, site.ts, hooks/
├── assets/             imagens do design, logos (`logos/`), fonte de ícones (`fontello/`)
├── api/ e keystatic/   rotas do admin
```

Na raiz: `content/` (YAML), `public/content/` (imagens e PDF do CMS), `keystatic.config.ts`, `next.config.ts`, `tests/`.

## Convenções

- Componentes: `export default function NomeDoComponente`, PascalCase, um principal por arquivo; `"use client"` quando há estado, efeitos ou listeners.
- Props sempre tipadas com `interface Props`; sem `any`.
- Tailwind direto no JSX; CSS próprio só para o que o Tailwind não cobre (`animated-shadow`, por exemplo).
- Hooks em `utils/hooks/`, um por arquivo, com JSDoc curto (parâmetros e retorno).
- **Navegação e links são sempre elementos reais**: `<a href="#secao">`, `ExternalLink` (nova aba + `noopener noreferrer`), `mailto:` e `<a href download>`. Nada de `span`/`div` com `onClick` para navegar.
- Textos de UI em português (pt-BR).
- Antes de criar um componente, procure em `components/` e `components/shared/`.
