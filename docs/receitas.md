# Receitas

## Adicionar um projeto
1. No admin, **Projetos → Add**: nome, posição (`order`, sem repetir), chamada, plataforma, tecnologias, equipe, links, capa e blocos do modal.
2. Salve. Em produção isso vira um commit e a Vercel republica; nenhum componente muda.

## Adicionar um item à jornada
Admin → **Jornada → Add**. Informe início e fim (`AAAA` ou `AAAA-MM`; sem fim = "atual"). Períodos de 1,5 ano ou mais viram faixa; os demais, estação.

## Adicionar uma tecnologia que já tem logo
Admin → **Tecnologias**: escolha o logo na lista e informe o link https. Cada logo só pode aparecer uma vez.

## Adicionar uma tecnologia com logo novo
1. Coloque o SVG em `src/app/assets/logos/`.
2. Em `src/app/content/technologies/logos.ts`, acrescente o nome em `LOGO_NAMES` e o rótulo em `LOGO_LABELS`.
3. Em `components/shared/LogoLink.tsx`, acrescente a entrada em `logoMap` (o `tsc` acusa se faltar algo).
4. Use o logo novo pelo admin.

## Trocar o currículo
Admin → **Contato e links** → campo do PDF. O arquivo vira `public/resume.pdf` e o anterior é apagado. Até 5 MB, precisa ser um PDF de verdade.

## Trocar o favicon
Copie um dos candidatos de `public/favicons/` por cima de `public/favicon.svg`.

## Adicionar uma seção nova à navegação
1. Crie `sections/NovaSecao.tsx` com `useHeaderAnchor("nova-secao")` e a ref no elemento raiz.
2. Monte a coreografia com `useGSAP` e `gsap.matchMedia()` nos três perfis (ver [movimento.md](movimento.md)).
3. Inclua a seção em `HomePage.tsx` na ordem desejada e o link no `Header`.

## Criar uma cena com `pin`
Use `trigger: <seção>` e `pin: <palco>`, e chame `softPin(scrollTrigger, palco)`. Não use `anticipatePin`.

## Criar um componente novo
Antes, procure em `components/` e `components/shared/`. Se for genérico, vai para `shared/`; se for de uma seção, fica ao lado dela. Props em `interface Props`, sem `any`.

## Diagnosticar um build quebrado
Leia a mensagem: ela traz `Local, item N "título": motivo`. Corrija o campo no admin (ou no YAML) e rode de novo. A versão anterior continua no ar enquanto isso.
