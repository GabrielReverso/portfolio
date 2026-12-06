# Movimento: o "filme" de rolagem

A página é um filme em cenas. Todo o movimento usa **GSAP**; cada seção monta a própria coreografia com `useGSAP` + `gsap.matchMedia()`.

## Importação do GSAP

`src/app/utils/gsap.ts` é o **ponto único** de importação: registra `useGSAP`, `ScrollTrigger`, `ScrollSmoother`, `Flip` e `SplitText` uma vez. Importe `gsap` e os plugins sempre dali.

## Três perfis

Cada seção declara o movimento em três perfis com `gsap.matchMedia()`:

1. **Desktop** (≥ 1024 px): ScrollTrigger em `scrub`, `pin` nas cenas longas e ScrollSmoother.
2. **Celular**: versão mais simples, sem pin pesado.
3. **`prefers-reduced-motion`**: sem cenas; o conteúdo aparece direto.

Regras que valem para todos:

- Conteúdo **sempre legível ao fim da cena** e visível **sem JS**; só decoração pode começar oculta.
- O ScrollSmoother só existe no desktop; o `SpaceCanvas` (céu fixo) e o header ficam fora dele.
- A ref de um elemento pai ainda não existe no efeito do filho: use `closest()` (ex.: `data-observatory-stage`, `data-timeline-stage`).

## O céu: `utils/space.ts`

Objeto compartilhado entre as cenas e o `SpaceCanvas`. As timelines animam os valores; o canvas só os lê a cada quadro.

| Campo | Significado |
| --- | --- |
| `warp` | Velocidade extra da câmera (0 = deriva, 1 = dobra espacial). **Exclusivo do hero.** |
| `darkness` | 0 = gradiente índigo do hero, 1 = espaço profundo (`#020617`). |
| `converge` | 0 = céu aberto, 1 = estrelas puxadas ao centro (chegada). |
| `scrollBoost` | Empurrão momentâneo vindo da velocidade de rolagem (exclusivo do hero). |
| `singularity` | Aproximação do buraco negro do Contato (lida pelo shader). |
| `observe` | Escurecimento do céu durante o observatório de Projetos. |
| `swirl` | Espiral das estrelas e aceleração do disco no buraco de minhoca. |

Depois do hero o céu fica calmo (deriva lenta, estrelas mais apagadas). Quem anima `observe` ou `swirl` **devolve a 0** no fim.

**Não use `overwrite: true`** em tweens do objeto `space`: mata as tweens das cenas. Use `"auto"`.

## Cenas fixas: `utils/softPin.ts`

Suaviza a entrada e a saída das cenas com `pin`: os filhos diretos do palco desaceleram ao entrar e aceleram ao sair, com a velocidade casada com a da rolagem. Toda cena com `pin` usa:

```ts
scrollTrigger: { trigger: secao, pin: palco, /* … */ }
softPin(scrollTrigger, palco);
```

**Não use `anticipatePin`**: com o ScrollSmoother causa um salto.

## Menu e seção ativa

Ver "Estado global" em [arquitetura.md](arquitetura.md): `useHeaderAnchor` + um único ScrollTrigger decide a seção ativa pela posição.

## Hook de movimento reduzido

`useReducedMotion()` (em `utils/hooks/`) devolve `boolean` e serve para componentes que escolhem entre animação e estado estático (o buraco negro, por exemplo, fica no SVG estático).
