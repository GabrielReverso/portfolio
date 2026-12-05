# Gabriel Reverso Pereira - Portfólio

Este é o repositório do meu portfólio profissional, desenvolvido com Next.js e Tailwind CSS para apresentar meus projetos e experiências na área de desenvolvimento.

![Preview do Site](https://gabrielreverso.dev.br/WebsitePreview.jpg)

## 📌 Tecnologias Utilizadas

**Next.js** - Framework React para aplicações modernas e otimizadas.

**Tailwind CSS** - Estilização rápida e responsiva.

**GSAP** - Animações e cenas amarradas à rolagem.

**Keystatic** - Admin do conteúdo (jornada, projetos, certificados, serviços, tecnologias, contato e currículo), com login pelo GitHub.

**TypeScript** - Para maior segurança no desenvolvimento.

## 🚀 Como Rodar o Projeto

Clone este repositório:

```ssh
git clone https://github.com/GabrielReverso/portfolio.git
cd portfolio
```

Instale as dependências:

```ssh
pnpm install
```

Inicie o servidor de desenvolvimento:

```ssh
pnpm dev
```

Acesse http://localhost:3000 no navegador.

## ✏️ Editando o conteúdo

O conteúdo editável (jornada, projetos, certificados, "O que eu faço", tecnologias, contato e currículo) fica em `content/` e é editado pelo admin do Keystatic:

```ssh
pnpm dev
```

Imagens (PNG, JPEG ou WebP, até 2 MB) e o PDF do currículo (até 5 MB) são enviados pelo próprio admin e ficam em `public/content/`; o build confere o conteúdo de cada arquivo.

Abra `http://localhost:3000/keystatic`. Em desenvolvimento o admin grava direto nos arquivos; em produção (`/keystatic` no site publicado) ele entra com o login do GitHub e cada salvamento vira um commit. O build de produção exige as variáveis `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` e `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.

Testes das funções puras: `node --test "tests/*.test.mjs"`.

## 📂 Estrutura do Projeto

```
Portfolio/
│
├── public/
│   └── assets
│
├── src/
│   └── app/
│       ├── assets/
│       │
│       ├── components/
│       │
│       ├── sections/
│       │
│       ├── stores/
│       │
│       ├── utils/
│       │   ├── functions/
│       │   └── hooks/
│       │
│       ├── global.css
│       ├── layout.tsx
│       └── page.tsx
│
├── content/              (conteúdo editável em YAML, via Keystatic)
├── tests/                (testes das funções puras, `node --test`)
├── keystatic.config.ts   (campos e regras do admin)
├── next.config.ts
├── pnpm-lock.yaml
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## 🗂️ Detalhamento das Pastas

Abaixo estão descrições detalhadas das principais pastas dentro da estrutura do projeto, para facilitar a compreensão e manutenção do código:

-   **`utils/`** (`./src/app/utils/`):  
    Contém utilitários reutilizáveis da aplicação. Está dividida em:

    -   **`hooks/`** (`./src/app/utils/hooks/`):  
        Hooks personalizados utilizados para abstrair lógicas de estado ou efeitos colaterais.

    -   **`functions/`** (`./src/app/utils/functions/`):  
        Funções utilitárias reutilizáveis que auxiliam em cálculos, formatações e outras tarefas.

-   **`stores/`** (`./src/app/utils/stores/`):  
    Arquivos responsáveis pelo gerenciamento de estado global utilizando **Zustand**. Cada store centraliza dados e ações relacionadas à sua parte da aplicação.

-   **`sections/`** (`./src/app/utils/sections/`):  
    Componentes principais da página, divididos por seção (ex: Sobre, Projetos, Contato). Cada arquivo representa uma área visível do site.

-   **`components/`** (`./src/app/utils/components/`):  
    Componentes reutilizáveis menores, como botões, cards, ícones, ou elementos visuais utilizados em várias partes do layout.

## 📖 Funcionalidades

Apresentação profissional e portfólio de projetos.

Seção de contato com links para redes sociais.

Design responsivo e moderno.

Animações com AOS.

## 💡 Perguntas Frequentes

**1. Posso usar este projeto como base para meu próprio portfólio?**

Sim! Fique à vontade para clonar, modificar e personalizar como desejar, mas lembre-se de dar créditos e não utilizar as imagens do meu portfólio.

## 📬 Contato

Caso tenha alguma dúvida ou sugestão, entre em contato:

-   **Email**: [reversogabrielpereira@gmail.com](mailto:reversogabrielpereira@gmail.com)
-   **LinkedIn**: [linkedin.com/in/gabriel-reverso-pereira](https://www.linkedin.com/in/gabriel-reverso-pereira)
-   **GitHub**: [github.com/GabrielReverso](https://github.com/GabrielReverso)

---

Desenvolvido com 💙 por Gabriel Reverso Pereira
