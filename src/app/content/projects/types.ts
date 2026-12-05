import { StaticImageData } from "next/image";

/**
 * Formato de um projeto do portfólio. Cada projeto é um arquivo nesta pasta
 * (um objeto `ProjectEntry`) e a ordem de exibição fica em `index.ts`: para
 * trocar um projeto, edite ou substitua o arquivo dele; para acrescentar,
 * crie um arquivo e inclua na lista. Posição no observatório e código de
 * catálogo (GR-01…) são calculados, nunca escritos à mão.
 *
 * O formato é só dados (texto, links, imagens), pensado para um CMS editar
 * no futuro: as imagens viriam de URLs no lugar dos `require`.
 *
 * Texto corrido (`paragraphs`, `list`) aceita duas marcações simples:
 * - `*Nome*`: destaca o nome do projeto;
 * - `[texto](https://…)`: link externo (abre em nova aba).
 */
export interface ProjectEntry {
	/** Identificador único, em minúsculas e sem espaços (ex.: "codap") */
	slug: string;
	name: string;
	/** Frase curta sobre o projeto */
	tagline: string;
	platform: string;
	stack: string[];
	team: string[];
	/** Prêmio ou resultado, se houver (aparece no catálogo e no modal) */
	award?: string;
	links: ProjectLink[];
	/** Arte do astro no observatório */
	cover: {
		image: StaticImageData;
		/** Cor de fundo do disco atrás da arte */
		background: string;
		/** Arte com fundo transparente, que "sai" do disco no hover */
		cutout: boolean;
	};
	/** Conteúdo do modal, de cima para baixo */
	body: ProjectBlock[];
}

export interface ProjectLink {
	label: string;
	url: string;
}

export interface ProjectImage {
	src: StaticImageData;
	/** Sem `alt`, a imagem é decorativa (ilustração ou logo) */
	alt?: string;
}

/** Blocos do corpo do modal */
export type ProjectBlock =
	| {
			kind: "text";
			paragraphs: string[];
			/** Lista com marcadores depois dos parágrafos */
			list?: string[];
			/** Imagem ao lado do texto (empilhada no celular) */
			image?: ProjectImage & { size: "sm" | "md" | "lg" };
			/** Lado da imagem no desktop (padrão: antes do texto) */
			imageSide?: "start" | "end";
	  }
	| {
			kind: "gallery";
			images: StaticImageData[];
			/** Descrição comum às capturas */
			alt: string;
			/** Capturas de celular (retrato) ou de tela larga (paisagem) */
			orientation: "portrait" | "landscape";
	  }
	| {
			kind: "video";
			youtubeId: string;
			/** Rótulo do botão de play (acessível) */
			label: string;
	  };

/** Projeto pronto para exibir: o dado e o código de catálogo calculado */
export interface Project extends ProjectEntry {
	/** GR-01, GR-02…, na ordem de `index.ts` */
	catalog: string;
}
