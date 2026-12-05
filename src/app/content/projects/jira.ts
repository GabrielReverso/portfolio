import { ProjectEntry } from "./types";

const jira: ProjectEntry = {
	slug: "jira",
	name: "J.I.R.A",
	tagline: "Braço robótico controlado remotamente por app mobile",
	platform: "Hardware + Mobile",
	stack: ["React Native", "Expo", "ESP32"],
	team: ["Gabriel Reverso Pereira", "Otávio Ribeiro", "Vitor Ferraz Marini", "Felipe Granvile"],
	links: [{ label: "Vídeo", url: "https://www.youtube.com/watch?v=wC7iCR1UBZc" }],
	cover: { image: require("../../assets/Jira.webp"), background: "#000000", cutout: true },
	body: [
		{
			kind: "text",
			image: { src: require("../../assets/projects/jira-logo.webp"), size: "md" },
			paragraphs: [
				"*J.I.R.A* é um manipulador robótico com visão computacional, fabricado com impressora 3D e motorizado por ESP32. Inicialmente desenvolvido por [Otávio Ribeiro](https://www.linkedin.com/in/otaviormc/), [Vitor Ferraz Marini](https://www.linkedin.com/in/vitor-ferraz-marini/) e [Felipe Granvile](https://www.linkedin.com/in/felipe-granvile-494b75232/), *J.I.R.A* é capaz de distinguir entre as cores azul, amarelo e vermelho e separá-las de acordo com seu algoritmo.",
				"Posteriormente, participei do desenvolvimento de um aplicativo multiplataforma utilizando React Native e Expo para o *J.I.R.A*. Este aplicativo permite controlar remotamente em tempo real o braço robótico, utilizando uma comunicação HTTP com a ESP32.",
			],
		},
		{ kind: "video", youtubeId: "wC7iCR1UBZc", label: "Assistir ao vídeo do J.I.R.A" },
	],
};

export default jira;
