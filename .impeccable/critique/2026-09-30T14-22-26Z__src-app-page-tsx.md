---
target: Portfólio como filme (página inteira)
total_score: 20
max_score: 36
na_heuristics: 10
p0_count: 0
p1_count: 3
target_identity: "file:C:\\Projetos\\portfolio\\src\\app\\page.tsx"
target_fingerprint: "sha256:c96e73a1fa8d8e6cbd941debc20a596d409b2ae60cb8f3c43925272bc397c84b"
target_path: "C:\\Projetos\\portfolio\\src\\app\\page.tsx"
timestamp: 2026-09-30T14-22-26Z
slug: src-app-page-tsx
---
# Crítica 2 — portfólio como filme (commit 580faf1)

Method: dual-agent (A: design/experiência · B: detector + navegador)

## Heurísticas: 20/36 (56%, Aceitável; 10 n/a). Anterior: 17/32 (53%).
1 Visibilidade 2 · 2 Mundo real 2 · 3 Controle 2 · 4 Consistência 2 · 5 Prevenção 3 · 6 Reconhecimento 2 · 7 Flexibilidade 2 · 8 Estética 2 · 9 Recuperação 3 · 10 n/a

## Especificidade
Majoritariamente autoral (céu-câmera, nome dissolvendo, mascotes saindo da moldura, prêmios em repouso), com clichês de "site-filme" (palavra/ano gigante em contorno, dois trilhos horizontais seguidos, texto palavra a palavra).
Detector: 6 achados CLI conhecidos/falsos positivos. Navegador ~90, maioria paleta documentada (inflada pelo SplitText). Reais: gray-on-color em chips (15), dark-glow no marcador de ano/progresso, tight-leading.

## Prioridades
- [P1] Caminho do CV/contato quebra o "um gesto": CV some em ~450px, reaparece só em ~11.400 (grafite), nav "Currículo" sem PDF. → clarify + layout
- [P1] Filme longo demais: Contato em 12,7 telas (vs 6,9 estático); timeline 3.276px p/ 3 marcos; tela vazia pós-hero; dois trilhos horizontais. → distill + animate
- [P1] Conteúdo ilegível no meio das cenas; foco de teclado em texto a 12%. → harden + quieter
- [P2] Item ativo do menu errado quase sempre (aria-current errado). → harden
- [P2] Tecnologias discreta demais ("Outras" 2,44:1). → bolder

## Personas
Recrutador: CV some, nav Currículo sem PDF. Cliente: JAL Corp invisível, Cardapium sem demo, copy genérica, © 2025. Jordan: tela vazia pós-hero. Casey: rosto lavado sob riscos, marquee ilegível. Sam: foco em texto 12%, aria-current errado.

## Menores
Formas sobre botão GitHub no hero; clique em estrela dispara auto-scroll; linha SVG ignora connections; "Contato" encosta no header.

## Perguntas
Primeira+última tela bastam? O que a dobra significa? Onde o cliente vê algo no ar entregue a terceiros?
