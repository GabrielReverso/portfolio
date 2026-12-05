import type { JourneyDate, JourneyEntry } from "./types";

/** Data em anos decimais. Só o ano: início no começo do ano, fim no fim dele */
export function dateValue(date: JourneyDate, edge: "start" | "end"): number {
	const match = /^(\d{4})(?:-(\d{2}))?$/.exec(date);
	if (!match) throw new Error(`Data inválida na jornada: "${date}" (use AAAA ou AAAA-MM)`);
	const year = Number(match[1]);
	if (match[2] && (Number(match[2]) < 1 || Number(match[2]) > 12)) {
		throw new Error(`Data inválida na jornada: "${date}" (o mês vai de 01 a 12)`);
	}
	if (!match[2]) return edge === "start" ? year + 0.05 : year + 0.95;
	const month = Number(match[2]);
	return year + (month - (edge === "start" ? 1 : 0.5)) / 12;
}

const MONTHS = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

/** Data para leitura: "2025" ou "jul. 2026" */
export function formatDate(date: JourneyDate): string {
	const [year, month] = date.split("-");
	return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

/** Período para leitura: "2018 – 2020", "2025", "Desde jul. 2026" */
export function formatPeriod(entry: JourneyEntry): string {
	if (!entry.end) return `Desde ${formatDate(entry.start)}`;
	const start = formatDate(entry.start);
	const end = formatDate(entry.end);
	return start === end ? start : `${start} – ${end}`;
}

/**
 * Ordena os itens pela data de início (do mais antigo ao mais novo). Itens que
 * começam na mesma data mantêm a ordem em que vieram. Não altera a lista de
 * entrada; os itens vêm do CMS (`content/journey/*.yaml`).
 */
export function sortJourney(entries: JourneyEntry[]): JourneyEntry[] {
	return entries
		.map((entry, i) => ({ entry, i }))
		.sort((a, b) => dateValue(a.entry.start, "start") - dateValue(b.entry.start, "start") || a.i - b.i)
		.map(({ entry }) => entry);
}

export type { JourneyDate, JourneyEntry, JourneyLink } from "./types";
