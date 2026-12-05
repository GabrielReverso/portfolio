/** Posição de uma estação na superfície do planeta, em graus */
export interface StationPosition {
	lon: number;
	/** Entre 6 e 34: a vista é sempre de cima, para o anel não virar */
	lat: number;
}

/** Latitudes que se repetem de estação em estação (todas entre 6 e 34) */
const LATITUDES = [18, 6, 32, 12];

/**
 * Posição da estação do serviço `index` entre `count` serviços: as longitudes
 * se distribuem por igual em volta do planeta (a primeira em 20°) e a latitude
 * percorre um ciclo fixo. Assim a quantidade de serviços é livre.
 */
export function stationFor(index: number, count: number): StationPosition {
	return {
		lon: Math.round(20 + (index * 360) / count) % 360,
		lat: LATITUDES[index % LATITUDES.length],
	};
}
