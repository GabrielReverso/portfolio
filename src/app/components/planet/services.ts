/**
 * Serviços exibidos na seção "O que eu faço", um por parada do planeta.
 * Textos provisórios, derivados dos projetos reais; no futuro virão do CMS.
 */
export type ServiceIcon = "web" | "mobile" | "desktop" | "hardware";

export interface Service {
	id: string;
	icon: ServiceIcon;
	title: string;
	description: string;
	stack: string[];
	/** Projetos do portfólio que já seguiram por este caminho */
	projects: string[];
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
	},
	{
		id: "mobile",
		icon: "mobile",
		title: "Apps mobile",
		description:
			"Aplicativos Android e iOS a partir de uma única base de código, com cara e desempenho de app nativo.",
		stack: ["React Native", "Expo", "TypeScript"],
		projects: ["Codap", "Enciclopet"],
	},
	{
		id: "desktop",
		icon: "desktop",
		title: "Software desktop",
		description:
			"Programas para computador com interface moderna e acesso direto aos recursos da máquina.",
		stack: ["Electron", "React", "Go"],
		projects: ["Power Beast"],
	},
	{
		id: "hardware",
		icon: "hardware",
		title: "Software + hardware",
		description:
			"Aplicativos que conversam com o mundo físico: automação, sensores e controle de dispositivos.",
		stack: ["React Native", "Expo", "ESP32"],
		projects: ["J.I.R.A"],
	},
];
