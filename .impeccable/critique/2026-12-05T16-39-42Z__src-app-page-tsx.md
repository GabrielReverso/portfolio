---
target: Jornada espacial fase 2 (página inteira)
total_score: 25
max_score: 36
na_heuristics: 10
p0_count: 0
p1_count: 1
target_identity: "file:c:\\Projetos\\portfolio\\src\\app\\page.tsx"
target_fingerprint: "sha256:97a5ae111b38a53399af426249c05852a79ed6e7463e63f55230a4ba6946cd33"
target_path: "c:\\Projetos\\portfolio\\src\\app\\page.tsx"
timestamp: 2026-12-05T16-39-42Z
slug: src-app-page-tsx
---
# Crítica 3 — jornada espacial, fase 2 (sistema, trajetória, observatório, túnel)

⚠️ DEGRADED: single-context (sessão sem autorização para subagentes; A concluída antes de B)

## Heurísticas: 25/36 (69%, Bom; 10 n/a). Anterior: 20/36 (56%).
1 Visibilidade 3 · 2 Mundo real 3 · 3 Controle 3 · 4 Consistência 3 · 5 Prevenção 3 · 6 Reconhecimento 2 · 7 Flexibilidade 2 · 8 Estética 3 · 9 Recuperação 3 · 10 n/a

## Especificidade
Autoral: cada seção é um lugar do mesmo céu (hiperespaço → sistema → planeta → observatório → trajetória → buraco negro → túnel de volta), com dados reais nos instrumentos (catálogo GR-0n, prêmios, ano da missão). Restam clichês leves: ano gigante em contorno, leitura RA/DEC decorativa.
Detector CLI: 32 achados, todos deriva de DESIGN.md (cores/tamanhos/fonte não documentados: astro-tag 0.9375rem, relógio do ano clamp(4.5rem,8vw,8rem), Fontello, cores de capa dos projetos = dados). Navegador: 98 (desktop) / 90 (celular); quase tudo ai-color-palette (ciano/violeta = identidade documentada), dark-glow e cursor do Typewriter intencionais, overflow do hero intencional. Real: low-contrast branco sobre #0891b2 (3,7:1) no botão primário.

## Prioridades
- [P1] Botão primário (ActionLink) com texto branco a 3,7:1 sobre ciano-600 (hover pior). → corrigido nesta rodada: ciano-700→violeta-600, hover escurece (5,4:1 / 7,3:1).
- [P2] Entrada de "O que eu faço" no desktop: ~1,5 tela só com o planeta antes do título (vale emocional curto). → conceito, para o usuário. animate/distill
- [P2] Projetos no desktop só aparecem quando a lente chega: triagem rápida exige rolar as 5 paradas até o panorama (pedido explícito do usuário; troca consciente). → nenhum
- [P2] Linha do tempo: cards fora da estação ativa ficam muito apagados durante a cena. → quieter/polish
- [P3] Certificados: imagens cinza-claras chapadas destoam do céu escuro. → polish

## Personas
Recrutador: CV a um gesto (hero, menu Currículo, Contato); projetos só no panorama. Cliente: projetos com fatos (plataforma, equipe, prêmio) e modal com galeria. Sam (teclado/leitor): menu agora marca a seção certa em todos os saltos; foco em astro não descoberto leva ao panorama.

## Menores
404 do favicon em dev (basePath); recarregar no meio da página restaura ~metade da rolagem (pré-existente); indicador "N" do Next só em dev.

## Perguntas
O planeta sozinho antes do título é pausa ou espera? A leitura RA/DEC fixa vale como enfeite ou deveria variar por astro?
