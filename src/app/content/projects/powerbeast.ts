import { ProjectEntry } from "./types";

const powerbeast: ProjectEntry = {
	slug: "powerbeast",
	name: "Power Beast",
	tagline: "Monitoramento de bateria e recursos para notebooks gamer",
	platform: "Desktop",
	stack: ["React", "Electron", "Go"],
	team: ["Gabriel Reverso Pereira", "Felipe Granvile"],
	award: "2º lugar · 16º desafio UNAERP",
	links: [{ label: "Site oficial", url: "https://powerbeast.com.br" }],
	cover: { image: require("../../assets/Dragon.webp"), background: "#0b1018", cutout: true },
	body: [
		{
			kind: "text",
			image: { src: require("../../assets/projects/powerbeast-icon.webp"), size: "md" },
			paragraphs: [
				"*Power Beast* é um aplicativo de monitoramento e otimização de baterias de notebooks dedicado ao público gamer. Desenvolvido inicialmente em Go por [Gabriel Reverso Pereira](https://www.linkedin.com/in/gabriel-reverso-pereira) e [Felipe Granvile](https://www.linkedin.com/in/felipe-granvile-494b75232/) como proposta para o 16º desafio da engenharia da computação na Universidade de Ribeirão Preto (UNAERP), onde alcançou o segundo lugar. Refeito recentemente utilizando React e Electron, proporcionando uma interface mais intuitiva e agradável aos usuários.",
			],
		},
		{
			kind: "text",
			imageSide: "end",
			image: {
				src: require("../../assets/projects/powerbeast-1.webp"),
				alt: "Captura de tela do menu principal do Power Beast",
				size: "lg",
			},
			paragraphs: [
				"Além de um otimizador e um overlay para monitoramento da bateria, o menu do *Power Beast* conta com as seguintes informações:",
			],
			list: ["Porcentagem da bateria", "Vida útil", "Tempo restante", "Estado atual"],
		},
		{
			kind: "text",
			paragraphs: [
				"Em informações avançadas é possível ver outras informações como: capacidade atual, capacidade de projeto, capacidade total e voltagem, além de informações da CPU e da memória RAM.",
			],
		},
		{
			kind: "gallery",
			orientation: "landscape",
			alt: "Captura de tela das informações avançadas do Power Beast",
			images: [
				require("../../assets/projects/powerbeast-2.webp"),
				require("../../assets/projects/powerbeast-3.webp"),
			],
		},
		{
			kind: "text",
			paragraphs: ["Confira o site oficial: [powerbeast.com.br](https://powerbeast.com.br)"],
		},
	],
};

export default powerbeast;
