/**
 * Trajetória da linha do tempo do Currículo (desktop): um arco de lançamento,
 * sem React e sem DOM. `u` vai de 0 (início do trilho, à esquerda) a 1 (fim,
 * à direita); alturas são frações da altura do trilho (0 = topo).
 *
 * A curva é uma função de `u` (nunca volta para trás): a sonda fica sempre
 * no ponto em que x = progresso × largura, que é o centro da tela durante a
 * cena, e cada marco fica em x = `at` × largura.
 */

/** Altura no início (sobe já inclinada, como num lançamento) */
const START = 0.5;
/** Altura do ápice e onde ele fica */
const APEX = 0.12;
const APEX_AT = 0.55;
/** Altura no fim: desce e sai pela direita, ainda inclinada */
const END = 0.3;

/** Altura da trajetória em `u`, como fração da altura do trilho */
export function trajectoryY(u: number): number {
	if (u <= APEX_AT) return START + (APEX - START) * Math.sin(((u / APEX_AT) * Math.PI) / 2);
	const t = (u - APEX_AT) / (1 - APEX_AT);
	return APEX + (END - APEX) * (1 - Math.cos((t * Math.PI) / 2));
}

/** Derivada de `trajectoryY` em relação a `u` (frações por unidade de `u`) */
function trajectorySlope(u: number): number {
	if (u <= APEX_AT) {
		return (((APEX - START) * Math.PI) / 2 / APEX_AT) * Math.cos(((u / APEX_AT) * Math.PI) / 2);
	}
	const t = (u - APEX_AT) / (1 - APEX_AT);
	return (((END - APEX) * Math.PI) / 2 / (1 - APEX_AT)) * Math.sin((t * Math.PI) / 2);
}

/**
 * Ponto da trajetória em `u`, em pixels de um trilho `width` × `height`, e o
 * ângulo da direção do movimento (graus, 0 = para a direita, positivo = descendo).
 */
export function trajectoryPoint(u: number, width: number, height: number) {
	const x = u * width;
	const y = trajectoryY(u) * height;
	const angle = (Math.atan2(trajectorySlope(u) * height, width) * 180) / Math.PI;
	return { x, y, angle };
}

/**
 * `d` do SVG da trajetória num viewBox `width` × `height`: segmentos cúbicos
 * de Hermite (pontas e tangentes exatas da curva), lisos em qualquer escala.
 */
export function trajectoryPath(width: number, height: number, segments = 24): string {
	let d = `M0 ${(trajectoryY(0) * height).toFixed(2)}`;
	for (let i = 0; i < segments; i++) {
		const u0 = i / segments;
		const u1 = (i + 1) / segments;
		const du = u1 - u0;
		const y0 = trajectoryY(u0);
		const y1 = trajectoryY(u1);
		const c1 = [(u0 + du / 3) * width, (y0 + (trajectorySlope(u0) * du) / 3) * height];
		const c2 = [(u1 - du / 3) * width, (y1 - (trajectorySlope(u1) * du) / 3) * height];
		d += ` C${c1.map((v) => v.toFixed(2)).join(" ")} ${c2.map((v) => v.toFixed(2)).join(" ")} ${(u1 * width).toFixed(2)} ${(y1 * height).toFixed(2)}`;
	}
	return d;
}
