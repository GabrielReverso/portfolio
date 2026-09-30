import { StaticImageData } from "next/image";

export type ProjectType =
	| "codap"
	| "powerbeast"
	| "jira"
	| "cardapium"
	| "enciclopet";

export interface ProjectLink {
	label: string;
	url: string;
}

export interface Project {
	type: ProjectType;
	name: string;
	/** Frase curta exibida na estrela da constelação */
	tagline: string;
	platform: string;
	stack: string[];
	team: string[];
	award?: string;
	links: ProjectLink[];
	image: StaticImageData;
	/** Cor de fundo atrás da arte do projeto */
	imageBackground: string;
	/** Arte com fundo transparente, que pode "sair" da moldura no hover */
	cutout: boolean;
	/** Centro da estrela na constelação desktop (lg+), em % da área da constelação */
	position: { x: number; y: number };
}

/**
 * Dados factuais de cada projeto, extraídos do conteúdo de ProjectModal.
 * Ordem = ordem de leitura/foco da constelação.
 */
const projects: Project[] = [
	{
		type: "codap",
		name: "Codap",
		tagline: "App Android interativo para aprender desenvolvimento web",
		platform: "Android",
		stack: ["React Native"],
		team: ["Gabriel Reverso Pereira", "Gabriel Simões"],
		award: "1º lugar · 14º desafio UNAERP",
		links: [
			{
				label: "Site oficial",
				url: "https://codap.gabrielsimoesdeveloper.com.br",
			},
			{ label: "GitHub", url: "https://github.com/gabrielsimoest/Codap" },
		],
		image: require("../../assets/Cody.webp"),
		imageBackground: "#141f29",
		cutout: true,
		position: { x: 12, y: 27 },
	},
	{
		type: "powerbeast",
		name: "Power Beast",
		tagline: "Monitoramento de bateria e recursos para notebooks gamer",
		platform: "Desktop",
		stack: ["React", "Electron", "Go"],
		team: ["Gabriel Reverso Pereira", "Felipe Granvile"],
		award: "2º lugar · 16º desafio UNAERP",
		links: [{ label: "Site oficial", url: "https://powerbeast.com.br" }],
		image: require("../../assets/Dragon.webp"),
		imageBackground: "#0b1018",
		cutout: true,
		position: { x: 50, y: 22 },
	},
	{
		type: "jira",
		name: "J.I.R.A",
		tagline: "Braço robótico controlado remotamente por app mobile",
		platform: "Hardware + Mobile",
		stack: ["React Native", "Expo", "ESP32"],
		team: [
			"Gabriel Reverso Pereira",
			"Otávio Ribeiro",
			"Vitor Ferraz Marini",
			"Felipe Granvile",
		],
		links: [
			{
				label: "Vídeo",
				url: "https://www.youtube.com/watch?v=wC7iCR1UBZc",
			},
		],
		image: require("../../assets/Jira.webp"),
		imageBackground: "#000000",
		cutout: true,
		position: { x: 88, y: 30 },
	},
	{
		type: "enciclopet",
		name: "Enciclopet",
		tagline: "Guia de raças de cães e gatos para Android e iOS",
		platform: "Android + iOS",
		stack: ["React Native", "Expo"],
		team: ["Gabriel Reverso Pereira", "Antony Lampa"],
		award: "Finalista · 18º desafio UNAERP",
		links: [
			{
				label: "Vídeo",
				url: "https://www.youtube.com/watch?v=dbHEjlDOqZY",
			},
		],
		image: require("../../assets/Enciclopet.webp"),
		imageBackground: "#e3dcd6",
		cutout: false,
		position: { x: 69, y: 70 },
	},
	{
		type: "cardapium",
		name: "Cardapium",
		tagline: "Site demonstrativo de um cardápio virtual",
		platform: "Web",
		stack: ["Vue.js", "Tailwind", "PHP"],
		team: ["Gabriel Reverso Pereira", "Felipe Granvile"],
		links: [
			{
				label: "GitHub",
				url: "https://github.com/GabrielReverso/cardapium",
			},
		],
		image: require("../../assets/Cardapium.webp"),
		imageBackground: "#141f29",
		cutout: false,
		position: { x: 31, y: 69 },
	},
];

export interface ProjectConnection {
	from: ProjectType;
	to: ProjectType;
	/** O que os dois projetos têm em comum (dado real, exibido no hover) */
	reason: string;
}

/** Ligações da constelação: só o que os projetos realmente compartilham */
export const connections: ProjectConnection[] = [
	{ from: "codap", to: "powerbeast", reason: "Desafio UNAERP" },
	{ from: "powerbeast", to: "enciclopet", reason: "Desafio UNAERP" },
	{ from: "codap", to: "enciclopet", reason: "React Native" },
	{ from: "jira", to: "enciclopet", reason: "React Native + Expo" },
	{ from: "powerbeast", to: "jira", reason: "Com Felipe Granvile" },
	{ from: "cardapium", to: "powerbeast", reason: "Com Felipe Granvile" },
];

export default projects;
