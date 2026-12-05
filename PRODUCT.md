# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dois públicos, com o mesmo peso:

- **Recrutadores / RH** — fazem triagem rápida de candidatos a vagas de desenvolvimento (estágio / júnior). Precisam entender em segundos quem é Gabriel, o que ele sabe fazer, baixar o currículo e chegar ao contato.
- **Clientes freelance** — pessoas ou empresas procurando alguém para construir um site ou app. Precisam ver projetos reais entregues, as plataformas que ele domina (mobile, web, desktop) e um caminho curto até o contato.

Ambos chegam pelo link do LinkedIn, GitHub ou busca pelo nome, geralmente sem contexto prévio.

## Product Purpose

Portfólio pessoal de Gabriel Reverso Pereira, desenvolvedor mobile, web e desktop de Ribeirão Preto, SP. Apresenta quem ele é, as tecnologias que usa, os projetos em que participou, sua trajetória acadêmica e profissional, e leva o visitante a entrar em contato.

Sucesso = um recrutador baixa o currículo ou entra em contato para uma vaga, **ou** um cliente entra em contato para um projeto freelance. Os dois objetivos têm peso igual.

## Positioning

Desenvolvedor que atua nas três frentes — mobile (React Native), web (React / Next.js) e desktop — com formação dupla em Engenharia da Computação (UNAERP, 2022–2026) e Técnico em Automação Industrial (ETEC, 2018–2020). Essa base em automação aparece em projetos que cruzam software e hardware (ex.: J.I.R.A, braço robótico controlado por app), algo que um portfólio puramente web não sustenta.

## Operating Context

- Página única (single-page) com navegação por âncoras: Home, Sobre mim, O que eu faço, Projetos, Tecnologias, Jornada, Contato.
- Os detalhes de cada projeto abrem em modal a partir de cards expansíveis.
- Ações de conversão existentes: abrir LinkedIn, abrir GitHub, baixar currículo em PDF, abrir e-mail.
- Visitado tanto em desktop quanto em celular (recrutadores e clientes abrem links pelo LinkedIn no telefone).

## Capabilities and Constraints

- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS, com conteúdo editável pelo Keystatic (`/keystatic`) e publicado na Vercel em `https://gabrielreverso.dev.br`.
- Sem backend, API, banco de dados ou formulário de contato: o contato acontece por links externos (LinkedIn, e-mail via `mailto:`).
- Imagens passam pelo otimizador do Next (AVIF/WebP, tamanhos sob medida); o limite de envio pelo admin é 2 MB por imagem.
- Textos de interface em português (pt-BR); `lang="pt-BR"`, `color-scheme: dark`.
- Gerenciador de pacotes: pnpm.

## Brand Commitments

- Nome: **Gabriel Reverso Pereira** ("Gabriel Reverso" em título/SEO). Voz em primeira pessoa, próxima e entusiasmada ("Olá, eu sou o Gabriel", "O que está esperando? Entre já em contato e torne seu projeto realidade!").
- A identidade visual atual é a **base evolutiva** do site: trabalho futuro deve preservar a essência (fundo escuro índigo/violeta, ciano como cor de destaque, formas circulares flutuantes com parallax, borda de gradiente cônico animado, tipografia Geist / Geist Mono), permitindo refinamentos pontuais — não uma substituição por outro mundo visual sem pedido explícito.
- Foto pessoal (`src/app/assets/gabriel.webp`) é parte da apresentação.
- As imagens do portfólio são pessoais e não devem ser reutilizadas por terceiros (README).

## Evidence on Hand

- Projetos com imagens reais: Codap (app Android para aprender desenvolvimento web), Power Beast (app desktop de monitoramento de bateria e recursos), J.I.R.A (braço robótico controlado por app mobile), Cardapium (site demonstrativo de cardápio virtual), Enciclopet (guia de raças de cães e gatos para Android e iOS) — dados e imagens no admin (`content/projects/`, `public/content/projects/`).
- Currículo em PDF: `public/Gabriel_Reverso_Pereira_-_Desenvolvimento_de_Software_e_Web.pdf`.
- Experiência profissional: desenvolvimento do site JAL Corp (freelancer, 2025).
- Certificados (React 18 for Beginners; The Ultimate React Native Series pt. 1) no admin (`content/certificates.yaml`, `public/content/certificates/`), em carrossel dentro de "Minha jornada".
- Logos de tecnologias em `src/app/assets/logos/`.
- **Não existem** depoimentos, clientes citáveis, métricas de resultado ou números de impacto. Não inventar.

## Product Principles

1. **Dois leitores, um caminho curto.** Toda seção deve servir tanto ao recrutador em triagem rápida quanto ao cliente avaliando capacidade — e o contato/currículo nunca fica a mais de um gesto de distância.
2. **Mostrar, não afirmar.** Projetos reais, com imagens reais, pesam mais que adjetivos; nunca fabricar prova social.
3. **Versatilidade é o diferencial.** Mobile, web, desktop e a ponte com hardware devem ficar evidentes, não enterrados.
4. **Personalidade com propósito.** O tom próximo e a identidade visual marcante são parte de quem Gabriel é; evoluí-los, sem apagá-los.
