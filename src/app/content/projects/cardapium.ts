import { ProjectEntry } from "./types";

const cardapium: ProjectEntry = {
	slug: "cardapium",
	name: "Cardapium",
	tagline: "Site demonstrativo de um cardápio virtual",
	platform: "Web",
	stack: ["Vue.js", "Tailwind", "PHP"],
	team: ["Gabriel Reverso Pereira", "Felipe Granvile"],
	links: [{ label: "GitHub", url: "https://github.com/GabrielReverso/cardapium" }],
	cover: { image: require("../../assets/Cardapium.webp"), background: "#141f29", cutout: false },
	body: [
		{
			kind: "text",
			paragraphs: [
				"*Cardapium* é um site experimental desenvolvido por [Gabriel Reverso Pereira](https://www.linkedin.com/in/gabriel-reverso-pereira) e [Felipe Granvile](https://www.linkedin.com/in/felipe-granvile-494b75232/). Utilizando Vue.js e Tailwind, o site conta com um servidor PHP para simular um cardápio online.",
				"O site possui código aberto e permite realizar login e cadastro. Além disso, os usuários podem efetuar pedidos de forma interativa.",
			],
		},
		{
			kind: "gallery",
			orientation: "landscape",
			alt: "Captura de tela do site Cardapium",
			images: [
				require("../../assets/projects/Cardapium-1.webp"),
				require("../../assets/projects/Cardapium-2.webp"),
			],
		},
		{
			kind: "text",
			paragraphs: ["[Repositório do GitHub](https://github.com/GabrielReverso/cardapium)"],
		},
	],
};

export default cardapium;
