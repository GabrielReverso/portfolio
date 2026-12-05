import { trajectoryY } from "./trajectory";

/**
 * Geometria das faixas de período (desktop), em pixels do trilho, sem React
 * e sem DOM. A faixa é um desvio da trajetória: sai da estação de início numa
 * rampa suave, corre paralela abaixo da curva e, se o período terminou, volta
 * à curva na data final (onde ganha um ponto). Em andamento, não volta.
 */

/** Distância da primeira raia até a curva, em px */
const GAP = 22;
/** Distância entre raias, em px */
const LANE_STEP = 14;
/** Comprimento horizontal de cada rampa, em px */
const RAMP = 56;
/** Passo da amostragem do caminho, em px */
const STEP = 6;

export interface BandShape {
	from: number;
	to: number;
	lane: number;
	ongoing: boolean;
}

const smooth = (t: number) => {
	const c = Math.min(1, Math.max(0, t));
	return c * c * (3 - 2 * c);
};

/** Altura (px) da faixa no ponto `x` (px) do trilho `width` × `height` */
export function bandY(band: BandShape, x: number, width: number, height: number): number {
	const x0 = band.from * width;
	const x1 = band.to * width;
	// Faixa curta: as rampas encolhem para caberem as duas
	const ramp = Math.min(RAMP, (x1 - x0) / (band.ongoing ? 1 : 2));
	const out = smooth((x - x0) / ramp);
	const back = band.ongoing ? 1 : smooth((x1 - x) / ramp);
	const offset = (GAP + band.lane * LANE_STEP) * Math.min(out, back);
	return trajectoryY(x / width) * height + offset;
}

/** `d` do SVG da faixa, num viewBox do tamanho do trilho */
export function bandPath(band: BandShape, width: number, height: number): string {
	const x0 = band.from * width;
	const x1 = band.to * width;
	const steps = Math.max(2, Math.ceil((x1 - x0) / STEP));
	let d = "";
	for (let i = 0; i <= steps; i++) {
		const x = x0 + ((x1 - x0) * i) / steps;
		d += `${i ? "L" : "M"}${x.toFixed(1)} ${bandY(band, x, width, height).toFixed(1)}`;
	}
	return d;
}
