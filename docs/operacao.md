# Operação: deploy, ambiente e validação

## Deploy

- **Produção:** push na `master` publica em `gabrielreverso.dev.br` (Vercel, domínio apex). Outras branches geram previews.
- **Versão antiga:** branch `old` e tag `v1-original`, publicada no GitHub Pages (`/portfolio`, com `noindex`). A Vercel não builda a `old`; o workflow `deploy.yml` só existe nela.
- Os salvamentos do admin em produção viram commits na `master` e disparam um novo deploy.

## Variáveis de ambiente

O build precisa de quatro variáveis do Keystatic (na Vercel, em Production e Preview; as três primeiras como sensíveis):

`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`

Sem elas o build falha de propósito. **Nunca** commite valores reais; arquivos `.env*` não entram no repositório.

## Admin em produção (GitHub App)

O login usa um GitHub App instalado só na conta do dono e só neste repositório, com permissões de Contents (leitura e escrita) e Metadata (leitura). O Redirect URI do app deve conter apenas o domínio de produção. Proteções ao redor: ruleset da `master` (sem force-push nem exclusão), rate limit em `/api/keystatic` no Firewall da Vercel, Secret Protection no GitHub e 2FA nas contas.

No seletor de branch do admin a `master` vem por padrão; ao testar previews, escolha a branch da feature **antes** de salvar.

## Imagens

O otimizador do Next está ligado: `images.formats` serve AVIF e WebP e `images.localPatterns` libera só `/content/**` (CMS) e `/_next/static/media/**` (imagens importadas); qualquer outro caminho dá 400. Toda imagem usa `next/image` com `sizes` coerente com a largura renderizada, e só o hero tem `priority`. SVG (logos) entra com `.svg` na URL e não passa pelo otimizador. Medido ao percorrer a página e abrir dois modais: ~2,4 MB → 136 KB (desktop) e ~2,2 MB → 91 KB (celular).

## Desempenho (Lighthouse)

- `experimental.inlineCss` (em `next.config.ts`) embute o CSS no HTML: some o "render-blocking" das folhas de estilo e a cadeia HTML → CSS → fontes fica mais curta.
- A fonte de ícones Fontello declara `font-display: swap`.
- **Forced reflow** que sobra vem de dentro do GSAP/ScrollTrigger (`getComputedStyle` e medidas de layout ao montar as cenas) e do agendador do React; é inerente às cenas e não se corrige sem refazê-las.
- Em máquina de desenvolvimento a nota local varia muito de uma rodada para outra (TBT e CLS oscilam); compare as métricas estruturais (render-blocking, font-display, cadeia de rede) e rode várias vezes. O número que vale é o da Vercel em produção.

## Build e validação local

```bash
npx tsc --noEmit
node --test "tests/*.test.mjs"
```

Para um build local, passe valores de mentira e **use uma cópia** do projeto (o `pnpm dev` e o `pnpm build` compartilham o `.next`):

```bash
KEYSTATIC_GITHUB_CLIENT_ID=x KEYSTATIC_GITHUB_CLIENT_SECRET=x \
NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG=x KEYSTATIC_SECRET=<80 caracteres hex> \
pnpm build && pnpm start -p 3100
```

Depois confira no navegador em desktop (≥ 1024 px) e celular, e com `prefers-reduced-motion`. O `pnpm lint` ainda não está configurado (o Next abre um assistente de ESLint).

### Como validar mudanças de conteúdo ou de arquivos

1. Faça a alteração numa cópia do projeto.
2. Suba `pnpm dev` numa porta livre e confira a página (um conteúdo inválido aparece como erro 500 com a mensagem do item e do campo).
3. Volte o conteúdo ao original e confirme que a página volta ao normal.

## Pendências e cuidados conhecidos

- `pnpm dev -H 127.0.0.1` em rede não confiável: o modo local do admin exige o header `no-cors: 1`, mas qualquer cliente na rede pode enviá-lo.
- O admin grava listas vazias (`details: []`) e datas como `'2025'`; os carregadores lidam com isso.
- O primeiro envio de PDF pelo admin renomeia o currículo para `resume.pdf` e apaga o anterior.
