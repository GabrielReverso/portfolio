/**
 * Divide as tecnologias secundárias em até duas faixas: a primeira fica com
 * a metade de cima (arredondada para cima). Faixa vazia não é devolvida.
 */
export function splitRows<T>(others: readonly T[]): T[][] {
	const cut = Math.ceil(others.length / 2);
	return [others.slice(0, cut), others.slice(cut)].filter((row) => row.length > 0);
}
