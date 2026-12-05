/**
 * Serviços exibidos na seção "O que eu faço", um por parada do planeta.
 * Textos provisórios, derivados dos projetos reais; no futuro virão do CMS.
 */
export type ServiceIcon = "web" | "mobile" | "desktop" | "hardware";

/** Posição de uma estação na superfície do planeta, em graus */
export interface Station {
	lon: number;
	/** Entre 6 e 34: a vista é sempre de cima, para o anel não virar */
	lat: number;
}

export interface Service {
	id: string;
	icon: ServiceIcon;
	title: string;
	description: string;
	stack: string[];
	/** Projetos do portfólio que já seguiram por este caminho */
	projects: string[];
	/** Onde a estação deste serviço fica no planeta */
	station: Station;
}

export const services: Service[] = [
	{
		id: "web",
		icon: "web",
		title: "Aplicações web",
		description:
			"Sites e sistemas web rápidos, responsivos e acessíveis, do layout à publicação.",
		stack: ["Next.js", "React", "Vue.js", "TypeScript", "Tailwind"],
		projects: ["Cardapium"],
		station: { lon: 20, lat: 18 },
	},
	{
		id: "mobile",
		icon: "mobile",
		title: "Apps mobile",
		description:
			"Aplicativos Android e iOS a partir de uma única base de código, com cara e desempenho de app nativo.",
		stack: ["React Native", "Expo", "TypeScript"],
		projects: ["Codap", "Enciclopet"],
		station: { lon: 130, lat: 6 },
	},
	{
		id: "desktop",
		icon: "desktop",
		title: "Software desktop",
		description:
			"Programas para computador com interface moderna e acesso direto aos recursos da máquina.",
		stack: ["Electron", "React", "Go"],
		projects: ["Power Beast"],
		station: { lon: 215, lat: 32 },
	},
	{
		id: "hardware",
		icon: "hardware",
		title: "Software + hardware",
		description:
			"Aplicativos que conversam com o mundo físico: automação, sensores e controle de dispositivos.",
		stack: ["React Native", "Expo", "ESP32"],
		projects: ["J.I.R.A"],
		station: { lon: 325, lat: 12 },
	},
];
