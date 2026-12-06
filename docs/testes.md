# Testes

Não há Jest, Vitest nem Testing Library. A verificação automática são os testes das **funções puras**, com o runner nativo do Node 22:

```bash
node --test "tests/*.test.mjs"
```

O Node executa os `.ts` diretamente (remoção de tipos). Por isso um módulo testável precisa ser **puro** e só pode importar irmãos com `import type`: o Node não resolve o alias `@/` nem imports sem extensão. Pacotes externos (como `image-size`) são permitidos.

## O que está coberto

| Arquivo | Módulo | O que garante |
| --- | --- | --- |
| `safe-url.test.mjs` | `utils/safeUrl.ts` | Só `https:`/`mailto:`; recusa `javascript:`, `data:`, `http:`, relativos. |
| `journey.test.mjs` | `content/journey` | Datas, formato do período e ordenação. |
| `projects.test.mjs` | `content/projects` | Ordem por `order`, `order` repetido, catálogo `GR-01…`. |
| `services.test.mjs` | `content/services` | Posição das estações para 1 a N serviços. |
| `technologies.test.mjs` | `content/technologies` | Divisão em faixas e lista de logos. |
| `files.test.mjs` | `content/files` | Nome e caminho seguros; imagem só PNG/JPEG/WebP até 2 MB; PDF real até 5 MB. |
| `trajectory.test.mjs` | `components/timeline/trajectory.ts` | Alturas, ápice, ângulo da sonda e caminho SVG. |
| `orbits.test.mjs` | `components/system/orbits.ts` | Órbita "home" única, limites, periodicidade. |

## O que não é testado automaticamente

- Componentes React, cenas GSAP, canvas e WebGL: validam-se no navegador (desktop, celular e movimento reduzido).
- `content/load.ts` e `content/files/disk.ts`: dependem do disco e do Keystatic; validam-se com **falhas provocadas** numa cópia do projeto (ver [operacao.md](operacao.md)): arquivo disfarçado, caminho com `..`, link `javascript:`, `order` repetido etc. devem derrubar a página com o item e o campo na mensagem.
- `timeline/axis.ts` e `timeline/band.ts`: usam o alias `@/` ou imports sem extensão; para testá-los seria preciso ajustar os imports.

## Escrevendo um teste novo

1. Mantenha a lógica num arquivo `.ts` sem React e sem DOM.
2. Importe-o com o caminho completo e a extensão: `../src/app/.../arquivo.ts`.
3. Use `node:test` e `node:assert/strict`; um arquivo de teste por módulo, em `tests/NOME.test.mjs`.
4. Para falhas esperadas, teste a mensagem (`assert.throws(fn, /trecho/)`), já que o texto aponta o item e o campo.
