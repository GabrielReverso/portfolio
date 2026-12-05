import automacao from "./automacao";
import engenharia from "./engenharia";
import estagio6p from "./estagio-6p";
import jalCorp from "./jal-corp";
import portfolioPedro from "./portfolio-pedro";
import { JourneyDate, JourneyEntry } from "./types";

/**
 * Itens da jornada. A ordem desta lista não importa, exceto entre itens que
 * começam na mesma data (o primeiro listado vem antes): a trajetória ordena
 * pela data de início. Para acrescentar um item, crie o arquivo e inclua-o
 * aqui.
 */
const entries: JourneyEntry[] = [automacao, engenharia, jalCorp, portfolioPedro, estagio6p];

/** Data em anos decimais. Só o ano: início no começo do ano, fim no fim dele */
export function dateValue(date: JourneyDate, edge: "start" | "end"): number {
	const match = /^(\d{4})(?:-(\d{2}))?$/.exec(date);
	if (!match) throw new Error(`Data inválida na jornada: "${date}" (use AAAA ou AAAA-MM)`);
	const year = Number(match[1]);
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

const journey: JourneyEntry[] = entries
	.map((entry, i) => ({ entry, i }))
	.sort((a, b) => dateValue(a.entry.start, "start") - dateValue(b.entry.start, "start") || a.i - b.i)
	.map(({ entry }) => entry);

export default journey;
export type { JourneyDate, JourneyEntry, JourneyLink } from "./types";
