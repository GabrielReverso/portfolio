# Seções e componentes

## Seções (`src/app/sections/`)

| Seção | Âncora | O que mostra |
| --- | --- | --- |
| `Header` | — | Menu fixo; destaca o link da seção ativa. |
| `MainSection` | `#home` | Hero com a dobra espacial e as formas de `BackgroundShape`. |
| `AboutMe` | `#about-me` | Sistema solar (`HomeSystem`); o planeta "home" vira o planeta de Serviços. |
| `Services` | `#services` | Planeta com estações (`ServicePlanet`) e um painel por serviço. |
| `Projects` | `#projects` | Observatório (`ProjectObservatory`) e o `ProjectModal`. |
| `Technologies` | `#technologies` | Marquee de logos (`TechMarquee`). |
| `Journey` | `#journey` | Trajetória (`Timeline`), cards, `JourneyModal` e carrossel de certificados. |
| `Contact` | `#contact` | Buraco negro (`BlackHole`) e links de contato. |
| `Footer` | — | Rodapé. |

## Componentes grandes

### Sistema solar do "Sobre mim" — `components/system/`
`HomeSystem` desenha a estrela e os planetas em órbitas elípticas definidas em `orbits.ts` (dados e geometria puros, testados), em ordem de profundidade. O planeta de casa é o mesmo que vira o planeta de "O que eu faço"; a troca acontece num único ponto, `SWAP_POINT`. `homeDive` (`progress`, `fade`) é animado pela rolagem e lido a cada quadro.

### Planeta de "O que eu faço" — `components/planet/`
`ServicePlanet` é um SVG com **projeção ortográfica real**: continentes, meridianos e estações em longitude/latitude são reprojetados a cada quadro por `createPlanetRotator`. Cada estação acende junto com o painel do seu serviço. Ícones em `ServiceGlyph` (4 opções, com `useId` para o gradiente de cada instância). Tipos em `services.ts`; dados em `content/services.yaml`; a posição de cada estação vem de `stationFor`.

### Observatório de Projetos — `components/observatory/`
`ProjectObservatory`: no desktop o céu escurece (`space.observe`) e uma `TelescopeLens` percorre os astros na rolagem, descobrindo um a um até o panorama; no celular, uma mini-lente por astro. `ProjectAstro` é o botão que abre o modal. As posições são calculadas dentro do componente a partir da lista de projetos, então a quantidade é livre.

### Modais — `ProjectModal`, `JourneyModal`
Ambos sobre o `MorphDialog` (`components/shared/`): `<dialog>` nativo, com Esc, clique fora e retorno de foco nativos, que cresce a partir do elemento clicado. `ProjectModal` mostra a faixa de fatos (a coluna "Links" some sem links) e desenha os blocos de forma genérica. `JourneyModal` mostra detalhes, destaques, stack e links do item.

### Trajetória da jornada — `Timeline` e `components/timeline/`
Uma sonda percorre uma curva em SVG; cada item é uma estação, os períodos longos ou em andamento viram faixas, e há um relógio do ano. A matemática é pura e fica fora do React:

- `trajectory.ts`: a curva (`trajectoryY`, `trajectoryPoint`, `trajectoryPath`);
- `axis.ts`: datas → posição, espaço mínimo entre estações, raias das faixas;
- `band.ts`: as faixas são desvios da curva desenhados em pixels do trilho; saem da estação, correm abaixo e voltam à curva no fim. Ao passar o mouse mostram o rótulo do item e destacam o card.

### Buraco negro do Contato — `components/blackhole/`
`BlackHole` mostra uma ilustração SVG estática e só carrega o `BlackHoleCanvas` (WebGL puro, via `next/dynamic`) quando o visitante se aproxima. Sem WebGL, com GPU lenta ou movimento reduzido, fica o SVG. Com mouse, o conjunto acompanha o ponteiro em paralaxe. `WormholeLink` é o "Voltar ao início": um `<a href="#home">` real que, com movimento, mergulha no buraco negro (estrelas em espiral por `space.swirl`), atravessa um túnel de anéis, salta ao topo no escuro e sai no hero em hiperespaço.

### Marquee de tecnologias — `TechMarquee`
Faixa principal e até duas faixas secundárias (`splitRows`). Cada logo é um link para o site da tecnologia, via `LogoLink`.

### Certificados — `components/carousel/`
Carrossel **Embla**, sem autoplay, dentro da "Minha jornada"; cada certificado abre em tamanho real. Os dados vêm do admin.

### Som ambiente — `AmbientSound`
Botão fixo no canto inferior direito que liga um loop espacial baixo em Web Audio (`public/audio/contemplation.mp3`, CC0). Começa **desligado**, baixa a faixa só ao ligar e lembra a escolha em `localStorage`. Fica fora do `SmoothScroll`.

### Outros
- `SpaceCanvas`: o céu fixo (canvas), lê `space` a cada quadro.
- `SmoothScroll`: ScrollSmoother, só no desktop.
- `ScrollProgress`: barra de progresso da rolagem.

## Componentes compartilhados (`components/shared/`)

| Componente | Uso |
| --- | --- |
| `ActionLink` | Botão de ação padrão (`<a>` real; variantes `primary`/`secondary`; opções `external`, `download`, `glow`). Use **uma** ação `primary` por bloco. |
| `ExternalLink` | Link externo (nova aba + `noopener noreferrer`). |
| `MorphDialog` | `<dialog>` que cresce a partir do elemento clicado. |
| `RichText` | Texto com `*destaque*` e `[texto](url)` (links só via `safeUrl`). |
| `LogoLink` | Logo de tecnologia como link (mapa `logoMap`). |
| `FontelloIcon` | Ícone da fonte Fontello. |
| `BackgroundShape` | Formas geométricas, **exclusivas do hero**; nas outras seções a decoração vem do próprio universo (estrelas, órbitas, planetas). |
