---
target: Hero + Projetos (página inteira)
total_score: 17
max_score: 32
na_heuristics: 7,10
p0_count: 2
p1_count: 2
target_identity: "file:C:\\Projetos\\portfolio\\src\\app\\page.tsx"
target_fingerprint: "sha256:0d876340d8001e3330cc9cc61e55ca0743bc8931f05d31e04e11cf809da749df"
target_path: "C:\\Projetos\\portfolio\\src\\app\\page.tsx"
timestamp: 2026-09-26T02-24-54Z
slug: src-app-page-tsx
---
# Crítica: Hero + Projetos (página inteira)

Method: dual-agent (A: revisão de design · B: detector + navegador)

## Heurísticas (17/32, 53%, Aceitável; 7 e 10 n/a)
1 Visibilidade 2 · 2 Mundo real 3 · 3 Controle 1 · 4 Consistência 2 · 5 Prevenção 3 · 6 Reconhecimento 2 · 7 n/a · 8 Estética 2 · 9 Recuperação 2 · 10 n/a

## Especificidade
Em grande parte intercambiável (template padrão de portfólio dev). Diferencial (3 plataformas + hardware) ausente da composição. Typewriter esconde a versatilidade.
Detector: 11 achados CLI / 64 navegador. Falsos positivos: ai-color-palette (paleta documentada), overused-font, blinking-cursor, #000 default. Reais: gray-on-color nos botões LinkedIn/Currículo, nested-cards, tight-leading, font-size fora da escala no hero, image-hover-transform nos logos.

## Problemas prioritários
- [P0] Projetos inacessíveis por teclado; hover-gated no toque (ExpandableCard). → harden
- [P0] Modal não é diálogo (sem Esc, overlay-click, foco, role, label no ×). → harden
- [P1] Hero não responde quem/nível/por quê em 3s; CTAs de peso igual; foto cortada em 1440. → clarify, layout
- [P1] Cards sem prova em repouso; hover borra a arte; modal prosa-primeiro. → distill, typeset
- [P2] Sem prefers-reduced-motion; AOS mirror apaga seções. → animate

## Personas
Recrutador: sem nível na 1ª dobra, CV ausente em Contato, prêmios escondidos. Cliente: tom de estudante, links no ar escondidos, e-mail nunca visível, JAL Corp ausente. Casey: dois toques, ~2300px de cards, × pequeno, foto 928px priority. Sam: sem focus-visible, nav sem Tab, sem h1 do nome, sem skip link.

## Menores
Typos (róbotico, algoritimo, separar elas, explorarem e descobrir, que participei, Linkedin); console.log em produção; URL de CV fixa; <p>AAAAA</p>; 5º card órfão; hover grudado no toque.

## Perguntas
Frase da 1ª dobra? Hardware como assinatura? CV como CTA com halo? Projeto em destaque? Constelação como navegação?

## Wow gap
Hero sem estrelas, parallax genérico e estático no mobile; halos repetidos violam Halo Is Earned; sem transição card→modal. Matéria-prima: céu estrelado vivo (Mobile/Desktop/Web/Hardware), halo conquistado, mascotes saindo da moldura + shared-element, prêmios/stack como constelações. Corrigir P0 antes.
