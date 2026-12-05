/**
 * Formato de um item da jornada (formação, trabalho, projeto). Cada item é um
 * arquivo YAML em `content/journey/`, editado pelo admin do Keystatic
 * (`/keystatic`) e lido no build por `content/load.ts`; o formato dos campos
 * está em `keystatic.config.ts`. A ordem na trajetória é calculada pela data
 * de início. Não há limite de itens: o eixo de anos e a rolagem da cena se
 * ajustam.
 *
 * Texto corrido (`details`, `highlights`) aceita as marcações dos projetos:
 * `*Nome*` destaca e `[texto](https://…)` vira link externo (só https).
 */

/**
 * Data no formato "AAAA" (só o ano) ou "AAAA-MM" (ano e mês). O card mostra
 * exatamente a precisão escrita; o mês, quando há, também posiciona o item
 * dentro do ano na trajetória.
 */
export type JourneyDate = string;

export interface JourneyLink {
	label: string;
	url: string;
}

export interface JourneyEntry {
	/** Identificador único: o nome do arquivo YAML (ex.: "estagio-6p") */
	slug: string;
	/** Formação acadêmica ou experiência profissional (muda ícone e cor) */
	kind: "academic" | "job";
	title: string;
	/** Papel ou título obtido (ex.: "Bacharel", "Freelancer") */
	role: string;
	/** Instituição, empresa ou cliente */
	place?: string;
	start: JourneyDate;
	/** Fim; sem `end`, o item está em andamento ("atual") */
	end?: JourneyDate;
	/** Uma ou duas frases que aparecem no card */
	summary: string;
	/** Painel "Ver mais": parágrafos, de cima para baixo */
	details?: string[];
	/** Painel "Ver mais": lista de destaques (o que fez, entregas) */
	highlights?: string[];
	/** Tecnologias usadas */
	stack?: string[];
	links?: JourneyLink[];
}
