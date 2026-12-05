/**
 * Estado da "câmera" do céu do site, compartilhado entre as cenas e o
 * SpaceCanvas. As timelines das seções animam estes valores com GSAP e o
 * canvas apenas os lê a cada quadro.
 */
export const space = {
	/** Velocidade extra da câmera (0 = deriva, 1 = dobra espacial) */
	warp: 0,
	/** 0 = gradiente índigo do hero, 1 = espaço profundo (#020617) */
	darkness: 0,
	/** 0 = céu aberto, 1 = estrelas puxadas ao centro (chegada) */
	converge: 0,
	/** Empurrão momentâneo vindo da velocidade de rolagem */
	scrollBoost: 0,
	/** Aproximação do buraco negro do Contato (0 = longe, 1 = chegada) */
	singularity: 0,
	/** Observatório de Projetos: o céu escurece enquanto a lente observa (0 → 1) */
	observe: 0,
	/** Buraco de minhoca: estrelas em espiral e disco do buraco negro acelerado
	 *  (0 = repouso, 1 = máximo). Quem anima devolve a 0 ao terminar */
	swirl: 0,
};

export type Space = typeof space;
