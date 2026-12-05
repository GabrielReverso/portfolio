/**
 * Ordem e catálogo dos projetos. Os dados vêm do CMS (`content/projects/*.yaml`,
 * lidos por `loadProjects`); o formato está em `types.ts`. A posição de cada
 * astro no céu e o código de catálogo (GR-01…) são calculados, nunca escritos
 * à mão. O observatório foi pensado para 3 a 6 projetos.
 */

/** Ordena pelo campo `order`; `order` repetido é erro (a ordem ficaria ambígua) */
export function sortProjects<T extends { slug: string; order: number }>(entries: readonly T[]): T[] {
	const sorted = [...entries].sort((a, b) => a.order - b.order);
	for (let i = 1; i < sorted.length; i++) {
		if (sorted[i].order === sorted[i - 1].order) {
			throw new Error(
				`Projetos "${sorted[i - 1].slug}" e "${sorted[i].slug}": a posição ${sorted[i].order} está repetida`
			);
		}
	}
	return sorted;
}

/** Acrescenta o código de catálogo (GR-01, GR-02…) na ordem recebida */
export function withCatalog<T>(sorted: readonly T[]): (T & { catalog: string })[] {
	return sorted.map((entry, i) => ({ ...entry, catalog: `GR-${String(i + 1).padStart(2, "0")}` }));
}

export type { Project, ProjectBlock, ProjectEntry, ProjectImage, ProjectLink } from "./types";
