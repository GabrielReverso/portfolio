import { dateValue, JourneyEntry } from "@/app/content/journey";

/**
 * Eixo da trajetória da jornada (desktop), sem React e sem DOM. Converte
 * datas em `u` (0 = início do trilho, 1 = fim) para qualquer quantidade de
 * itens. O trilho é medido em "unidades": um ano vale uma unidade, mas duas
 * estações (cada uma com um card) nunca ficam a menos de `MIN_GAP` unidades,
 * para os cards não se sobreporem. As faixas usam o mesmo eixo: um projeto
 * feito durante um curso fica sempre dentro da faixa do curso.
 */

/** Distância mínima entre duas estações, em unidades (o card tem 24rem) */
const MIN_GAP = 1.6;
/** Margem antes do primeiro início e depois da última data */
const MARGIN = 0.5;
/** Períodos a partir deste tamanho (anos) viram faixa; abaixo, só estação */
const BAND_MIN = 1.5;

export interface AxisItem {
	entry: JourneyEntry;
	/** Posição da estação (início) */
	u: number;
	/** Faixa do período, se for longo ou em andamento */
	band: { from: number; to: number; lane: number; ongoing: boolean } | null;
}

export interface Axis {
	items: AxisItem[];
	/** Comprimento do trilho em unidades (a largura do trilho é proporcional) */
	units: number;
	/** Ano no ponto `p` (0–1) do trilho */
	yearAt: (p: number) => number;
}

interface Key {
	t: number;
	station: boolean;
	pos: number;
}

/** `entries` em ordem de início (como vem de `content/journey`) */
export function buildAxis(entries: JourneyEntry[]): Axis {
	if (!entries.length) return { items: [], units: 1, yearAt: () => 0 };

	const spans = entries.map((entry) => ({
		entry,
		start: dateValue(entry.start, "start"),
		end: entry.end ? dateValue(entry.end, "end") : null,
	}));
	const last = Math.max(...spans.map((s) => s.end ?? s.start));
	const axisFrom = spans[0].start - MARGIN;
	const axisTo = last + MARGIN;

	// Pontos de controle do eixo: as estações e as pontas das faixas
	const keys: Key[] = [{ t: axisFrom, station: false, pos: 0 }];
	const stationKeys = spans.map((s) => {
		const key = { t: s.start, station: true, pos: 0 };
		keys.push(key);
		return key;
	});
	spans.forEach((s) => s.end !== null && keys.push({ t: s.end, station: false, pos: 0 }));
	keys.push({ t: axisTo, station: false, pos: 0 });
	// Ordem estável: estações de mesma data ficam na ordem da lista
	keys.sort((a, b) => a.t - b.t);

	let lastStation = -Infinity;
	keys.forEach((key, i) => {
		if (i === 0) return;
		const prev = keys[i - 1];
		key.pos = prev.pos + (key.t - prev.t);
		if (key.station) {
			key.pos = Math.max(key.pos, lastStation + MIN_GAP);
			lastStation = key.pos;
		}
	});
	const units = keys[keys.length - 1].pos;

	/** Posição (0–1) de uma data que não é estação: interpolada entre as chaves */
	const at = (t: number) => {
		for (let i = 1; i < keys.length; i++) {
			const a = keys[i - 1];
			const b = keys[i];
			if (t <= b.t) {
				const f = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t);
				return (a.pos + (b.pos - a.pos) * f) / units;
			}
		}
		return 1;
	};

	// Faixas: a primeira raia livre (faixas que se cruzam no tempo não se sobrepõem)
	const laneEnds: number[] = [];
	const items: AxisItem[] = spans.map((s, i) => {
		const u = stationKeys[i].pos / units;
		const ongoing = s.end === null;
		const end = s.end ?? axisTo;
		if (!ongoing && end - s.start < BAND_MIN) return { entry: s.entry, u, band: null };
		let lane = laneEnds.findIndex((laneEnd) => laneEnd <= s.start);
		if (lane === -1) lane = laneEnds.length;
		laneEnds[lane] = end;
		return { entry: s.entry, u, band: { from: u, to: ongoing ? 1 : at(end), lane, ongoing } };
	});

	const yearAt = (p: number) => {
		const pos = p * units;
		for (let i = 1; i < keys.length; i++) {
			const a = keys[i - 1];
			const b = keys[i];
			if (pos <= b.pos) {
				const f = b.pos === a.pos ? 1 : (pos - a.pos) / (b.pos - a.pos);
				return Math.floor(a.t + (b.t - a.t) * f);
			}
		}
		return Math.floor(axisTo);
	};

	return { items, units, yearAt };
}
