/**
 * Sistema inventado do "Sobre mim": dados e geometria das órbitas, sem
 * React. Tudo em unidades do viewBox 600×600, com a estrela no centro.
 */

export const SYSTEM_VIEW = 600;
export const SYSTEM_CENTER = SYSTEM_VIEW / 2;
/** O plano do sistema é inclinado como o anel do planeta (rotate(-16)) */
const PLANE_ROTATION = (-16 * Math.PI) / 180;

export type OrbitKind = "rock" | "gas" | "ice" | "home";

export interface Orbit {
	id: string;
	/** Semieixo maior da elipse da órbita */
	rx: number;
	/** Achatamento da elipse (ry / rx): o quanto vemos o plano de lado */
	tilt: number;
	/** Segundos por volta */
	period: number;
	/** Ângulo inicial, em radianos */
	phase: number;
	/** Raio do planeta (para "home", largura do desenho do planeta com anel) */
	size: number;
	kind: OrbitKind;
}

/** Exatamente uma órbita "home": o planeta índigo com anel de "O que eu faço" */
export const ORBITS: Orbit[] = [
	{ id: "ember", rx: 92, tilt: 0.28, period: 40, phase: 0.6, size: 10, kind: "rock" },
	{ id: "home", rx: 165, tilt: 0.26, period: 90, phase: 2.15, size: 108, kind: "home" },
	{ id: "veil", rx: 225, tilt: 0.25, period: 120, phase: 4.3, size: 24, kind: "gas" },
	{ id: "frost", rx: 272, tilt: 0.24, period: 140, phase: 5.6, size: 12, kind: "ice" },
];

/**
 * Posição do planeta da órbita `o` no tempo `t` (segundos). `depth` vai de
 * −1 (atrás da estrela, no alto da elipse) a 1 (na frente, embaixo): quem
 * olha está um pouco acima do plano do sistema.
 */
export function orbitPosition(o: Orbit, t: number) {
	const a = o.phase + (2 * Math.PI * t) / o.period;
	const x = o.rx * Math.cos(a);
	const y = o.rx * o.tilt * Math.sin(a);
	const cos = Math.cos(PLANE_ROTATION);
	const sin = Math.sin(PLANE_ROTATION);
	return {
		x: SYSTEM_CENTER + x * cos - y * sin,
		y: SYSTEM_CENTER + x * sin + y * cos,
		depth: Math.sin(a),
	};
}

/** Contorno da órbita no SVG (elipse no plano inclinado) */
export function orbitTransform() {
	return `rotate(${(PLANE_ROTATION * 180) / Math.PI} ${SYSTEM_CENTER} ${SYSTEM_CENTER})`;
}

/**
 * Mergulho do "Sobre mim" no planeta de "O que eu faço", animado pela
 * rolagem e lido pelo `HomeSystem` a cada quadro (como o `space` do céu).
 * - `progress`: 0 = sistema inteiro; 1 = planeta "home" exatamente sobre o
 *   lugar do planeta de Serviços (`[data-dive-target]`).
 * - `fade`: 0 = planeta "home" visível; 1 = já trocado pelo de Serviços.
 * Quem anima volta os dois a 0 no cleanup.
 */
export const homeDive = { progress: 0, fade: 0 };

/**
 * Ponto da rolagem (início da seção de Serviços) em que o planeta "home" dá
 * lugar ao de Serviços, de uma vez. As duas seções usam o mesmo valor.
 */
export const SWAP_POINT = "top 92%";
