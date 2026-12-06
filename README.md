# Gabriel Reverso Pereira - Portfólio

Portfólio profissional em página única, publicado em **https://gabrielreverso.dev.br**. A página é uma "viagem espacial" guiada pela rolagem: hero, sistema solar do "Sobre mim", planeta de serviços, observatório de projetos, tecnologias, trajetória da jornada e um buraco negro no contato.

![Preview do Site](https://gabrielreverso.dev.br/WebsitePreview.jpg)

## 📌 Tecnologias

-   **Next.js 15** (App Router) e **React 19**, com **TypeScript** estrito.
-   **Tailwind CSS** para a estilização.
-   **GSAP** (ScrollTrigger, ScrollSmoother, Flip, SplitText) para as cenas amarradas à rolagem.
-   **Keystatic** como admin do conteúdo, com login pelo GitHub.
-   **Zustand** para o único estado global (seção ativa do menu).
-   **Vercel** para o deploy; **pnpm** como gerenciador de pacotes.

## 🚀 Como rodar

```bash
git clone https://github.com/GabrielReverso/portfolio.git
cd portfolio
pnpm install
pnpm dev        # http://localhost:3000
```

| Comando                       | O que faz                                                          |
| ----------------------------- | ------------------------------------------------------------------ |
| `pnpm dev`                    | Servidor de desenvolvimento (Turbopack).                           |
| `pnpm build`                  | Build de produção (precisa das variáveis do Keystatic, abaixo).    |
| `pnpm start`                  | Serve o build de produção.                                         |
| `node --test "tests/*.test.mjs"` | Testes das funções puras (Node 22).                             |
| `npx tsc --noEmit`            | Checagem de tipos.                                                 |

Use sempre o **pnpm** (não `npm`/`yarn`): o `pnpm-lock.yaml` é a única fonte das versões.

### Variáveis de ambiente

O build de produção exige quatro variáveis do Keystatic (na Vercel, em Production e Preview): `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` e `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`. Em `pnpm dev` elas não são necessárias. Para validar um build local, passe valores de mentira na linha de comando; nunca coloque segredos no repositório.

## ✏️ Editando o conteúdo

Tudo o que muda na página se edita no admin, em `/keystatic`:

| Admin               | Arquivo                      | O que controla                                           |
| ------------------- | ---------------------------- | -------------------------------------------------------- |
| Jornada             | `content/journey/*.yaml`     | Formação e trabalhos (trajetória, cards e modal).        |
| Projetos            | `content/projects/*.yaml`    | Astros do observatório e o conteúdo de cada modal.       |
| Certificados        | `content/certificates.yaml`  | Carrossel dentro da "Minha jornada".                     |
| O que eu faço       | `content/services.yaml`      | Painéis de serviços e estações do planeta.               |
| Tecnologias         | `content/technologies.yaml`  | Faixas do marquee de tecnologias.                        |
| Contato e links     | `content/contact.yaml`       | E-mail, LinkedIn, GitHub e o PDF do currículo.           |

-   **Em desenvolvimento** o admin grava direto nos arquivos locais.
-   **Em produção** ele entra com o login do GitHub (só quem tem acesso de escrita ao repositório) e cada salvamento vira um commit na `master`; a Vercel republica sozinha.
-   **Imagens e PDF** enviados pelo admin ficam em `public/content/`. Aceita PNG, JPEG e WebP de até 2 MB (SVG é recusado de propósito) e PDF de até 5 MB. O formato é decidido pelo conteúdo do arquivo, não pela extensão.
-   **Conteúdo inválido derruba o build**, com o item e o campo na mensagem (data fora do formato, link que não seja `https:`/`mailto:`, logo repetido, cor fora de `#RRGGBB`, arquivo que não é imagem, `order` de projeto repetido…). A Vercel mantém a versão anterior no ar.

## 🗂️ Estrutura

```
portfolio/
├── content/                 conteúdo editável em YAML (Keystatic)
├── public/
│   ├── content/             imagens enviadas pelo admin (projetos, certificados)
│   ├── audio/               loop do som ambiente
│   └── favicon.svg, resume.pdf (ou o nome do PDF atual), …
├── src/app/
│   ├── page.tsx             servidor: lê o conteúdo e entrega por props
│   ├── HomePage.tsx         cliente: empilha as seções
│   ├── layout.tsx           metadata, fontes e CSS global
│   ├── sections/            uma seção da página por arquivo
│   ├── components/          peças usadas pelas seções (e `shared/` para UI genérica)
│   ├── content/             carregadores e regras puras do conteúdo
│   ├── stores/              stores Zustand
│   ├── utils/               gsap, hooks, estado do céu, links seguros
│   └── assets/              imagens do próprio design, logos e fonte de ícones
├── tests/                   testes das funções puras (`node --test`)
├── keystatic.config.ts      campos e regras do admin
└── next.config.ts           imagens, cabeçalhos do admin
```

A página é gerada de forma estática no build. As únicas rotas de servidor são as do admin (`/keystatic` e `/api/keystatic`), que têm `noindex`, `X-Frame-Options: DENY` e `no-store`.

A documentação completa está em [docs/](docs/README.md): [arquitetura](docs/arquitetura.md), [conteúdo e admin](docs/conteudo-e-admin.md), [movimento](docs/movimento.md), [componentes](docs/componentes.md), [operação](docs/operacao.md), [testes](docs/testes.md) e [receitas](docs/receitas.md). O [CLAUDE.md](CLAUDE.md) traz as regras para o assistente de código. Contexto de produto e identidade visual estão em [PRODUCT.md](PRODUCT.md) e [DESIGN.md](DESIGN.md).

## 🧪 Testes e verificação

Não há framework de testes de interface. As funções puras têm testes com o runner nativo do Node (`node --test "tests/*.test.mjs"`): links seguros, datas e ordem da jornada, ordem e catálogo dos projetos, estações do planeta, divisão das faixas de tecnologias, validação de imagens e PDFs, trajetória da linha do tempo e órbitas do sistema. O resto se valida com `npx tsc --noEmit`, o build e o navegador.

## ♿ Acessibilidade e movimento

Navegação e links são elementos reais (`<a>`), os modais usam `<dialog>` nativo (Esc, foco e clique fora) e todo o movimento tem três perfis: desktop, celular e `prefers-reduced-motion`. O som ambiente começa desligado.

## 💡 Perguntas frequentes

**Posso usar este projeto como base para o meu portfólio?**
Sim! Fique à vontade para clonar, modificar e personalizar, mas dê os créditos e não use as imagens do meu portfólio.

**Onde está a versão antiga?**
Na branch `old` e na tag `v1-original` (publicada no GitHub Pages, com `noindex`).

## 📬 Contato

-   **E-mail**: [reversogabrielpereira@gmail.com](mailto:reversogabrielpereira@gmail.com)
-   **LinkedIn**: [linkedin.com/in/gabriel-reverso-pereira](https://www.linkedin.com/in/gabriel-reverso-pereira)
-   **GitHub**: [github.com/GabrielReverso](https://github.com/GabrielReverso)

---

Desenvolvido com 💙 por Gabriel Reverso Pereira
