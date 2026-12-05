import { config } from "@keystatic/core";

/**
 * Admin do conteúdo (Keystatic). Em desenvolvimento grava direto nos arquivos
 * locais; em produção entra com o login do GitHub e grava commits no
 * repositório (só quem tem acesso de escrita a ele consegue salvar).
 */
export default config({
	storage:
		process.env.NODE_ENV === "development"
			? { kind: "local" }
			: { kind: "github", repo: "GabrielReverso/portfolio" },
	collections: {},
});
