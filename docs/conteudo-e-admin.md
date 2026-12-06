# Conteúdo editável e admin

Tudo o que muda na página se edita no admin do **Keystatic**, em `/keystatic`. Os dados vivem em `content/` (raiz do repositório, YAML) e são lidos **no servidor, no build**, por `src/app/content/load.ts`. A estrutura dos campos e as regras de formato estão em `keystatic.config.ts`.

## O que o admin cobre

| Admin | Arquivo | Tipo | Observações |
| --- | --- | --- | --- |
| Jornada | `content/journey/*.yaml` | coleção | Um arquivo por item; quantidade livre. |
| Projetos | `content/projects/*.yaml` | coleção | O nome do arquivo é o slug; `order` define a posição. |
| Certificados | `content/certificates.yaml` | singleton | Lista ordenável (imagem + descrição); vazia esconde o bloco. |
| O que eu faço | `content/services.yaml` | singleton | Lista ordenável, mínimo 1. |
| Tecnologias | `content/technologies.yaml` | singleton | `main` (mínimo 1) e `others`. |
| Contato e links | `content/contact.yaml` | singleton | E-mail, LinkedIn, GitHub e PDF do currículo. |

## Modos do admin

- **`pnpm dev`:** modo local; o admin grava direto nos arquivos do repositório.
- **Produção:** entra com o login do GitHub (GitHub App). Cada salvamento vira um **commit na `master`** e a Vercel republica sozinha. Só quem tem acesso de escrita ao repositório pode editar.

## Cada conjunto

### Jornada
Tipo (`academic`/`job`), título, papel, local, início e fim (`"AAAA"` ou `"AAAA-MM"`; sem fim = em andamento, etiqueta "atual"), resumo do card e, opcionalmente, `details`, `highlights`, `stack` e `links`. Itens com detalhes ganham o "Ver mais", que abre o `JourneyModal`. Períodos de 1,5 ano ou mais, ou em andamento, viram **faixa** na trajetória; os demais, **estação**. A ordenação é pelo início (`content/journey/index.ts`).

### Projetos
`order` (inteiro ≥ 1, **não pode repetir**; lacunas são aceitas), nome, chamada, plataforma, `stack`, `team`, `award` (opcional), `links`, capa (`image`, `background` em `#RRGGBB`, `cutout`) e o corpo do modal como lista de blocos:

- `text`: `paragraphs`, `list` (opcional) e imagem opcional ao lado (`image`, `imageAlt`, `imageSize` sm/md/lg, `imageSide` start/end);
- `gallery`: `images` (mínimo 1), `alt` e `orientation` (retrato/paisagem);
- `video`: `youtubeId` (11 caracteres) e `label`.

No texto, `*Nome*` destaca e `[texto](url)` vira link (`RichText`). `content/projects/index.ts` ordena por `order` e gera o catálogo `GR-01`, `GR-02`… A lente e o panorama do observatório se ajustam à quantidade.

### Serviços
Título, ícone (um dos 4 de `ServiceGlyph`), descrição, stack e projetos (texto livre; vazio esconde a linha "Em projetos como…"). A posição da estação no planeta **não é editável**: `stationFor(i, n)` distribui as longitudes por igual (a primeira em 20°) e repete as latitudes `18, 6, 32, 12`, sempre entre 6° e 34°.

### Tecnologias
`main` (faixa principal) e `others` (divididas em até duas faixas por `splitRows`). Cada item tem `logo` (escolhido entre `LOGO_NAMES`, sem repetir no conjunto) e `link` https. Para uma tecnologia nova, ver [receitas.md](receitas.md).

### Contato e links
E-mail, LinkedIn, GitHub e o PDF do currículo (campo de arquivo). Alimentam hero, "Sobre mim", Projetos e Contato.

## Arquivos enviados pelo admin

Ficam em `public/content/<campo>/…`, e o YAML guarda o **caminho público completo** (ex.: `/content/projects/codap/cover/image.webp`). Em coleções o caminho é `<pasta>/<slug>/<caminho do campo>`. O PDF do currículo vira `public/resume.pdf`; ao trocar, o admin apaga o anterior.

Regras, checadas no build por `src/app/content/files/` (o formato é decidido pelo **conteúdo** do arquivo, nunca pela extensão):

| Regra | Valor |
| --- | --- |
| Imagens aceitas | PNG, JPEG e WebP (SVG é recusado de propósito: pode ter script; AVIF fora) |
| Tamanho da imagem | até 2 MB |
| PDF | começa com `%PDF-`, até 5 MB |
| Caminho | começa pelo prefixo do campo; sem `..`, `\`, `/` no início ou fim, ponto inicial ou caractere de controle |

`content/files/index.ts` é puro (testado); `content/files/disk.ts` lê o disco, confere que o arquivo está **dentro** da pasta do campo e delega a validação do conteúdo.

## Quando o build quebra de propósito

Conteúdo inválido derruba o build, com o item e o campo na mensagem; a Vercel mantém a versão anterior no ar. Exemplos:

- data fora do formato; link que não seja `https:`/`mailto:`; e-mail ou PDF fora do padrão;
- logo ou ícone inexistente; logo repetido; link de tecnologia que não é https;
- cor fora de `#RRGGBB`; `youtubeId` fora de 11 caracteres; `order` de projeto repetido;
- imagem que não é PNG/JPEG/WebP, acima de 2 MB, ou arquivo inexistente; PDF falso ou acima de 5 MB;
- lista que exige itens (serviços, tecnologias principais, projetos) vazia; descrição de certificado vazia.

Mensagens seguem o formato `Local, item N "título": motivo`.

## Segurança

Conteúdo do CMS **não é confiável**.

- Todo link passa por `utils/safeUrl.ts` (só `https:` e `mailto:`).
- Texto é renderizado pelo React; **não** se usa `dangerouslySetInnerHTML`.
- Arquivos são validados pelo conteúdo e confinados à pasta do campo.
- As rotas `/keystatic` e `/api/keystatic` têm `noindex`, `X-Frame-Options: DENY`, `Cache-Control: no-store`, `nosniff` e `Referrer-Policy: same-origin` (em `next.config.ts`), e ficam fora do `robots`.
- Sem as variáveis do Keystatic o build **falha de propósito** (fail-closed).
