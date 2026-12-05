import { ProjectEntry } from "./types";

const codap: ProjectEntry = {
	slug: "codap",
	name: "Codap",
	tagline: "App Android interativo para aprender desenvolvimento web",
	platform: "Android",
	stack: ["React Native"],
	team: ["Gabriel Reverso Pereira", "Gabriel Simões"],
	award: "1º lugar · 14º desafio UNAERP",
	links: [
		{ label: "Site oficial", url: "https://codap.gabrielsimoesdeveloper.com.br" },
		{ label: "GitHub", url: "https://github.com/gabrielsimoest/Codap" },
	],
	cover: { image: require("../../assets/Cody.webp"), background: "#141f29", cutout: true },
	body: [
		{
			kind: "text",
			image: { src: require("../../assets/Cody.webp"), size: "sm" },
			paragraphs: [
				"*Codap* é um aplicativo open-source Android desenvolvido em React Native por [Gabriel Reverso Pereira](https://www.linkedin.com/in/gabriel-reverso-pereira) e [Gabriel Simões](https://www.linkedin.com/in/gabrielsimoest/) como proposta para o 14º desafio da engenharia da computação na Universidade de Ribeirão Preto (UNAERP), conquistando o primeiro lugar no desafio.",
				"O objetivo do *Codap* é proporcionar uma educação prática em HTML, CSS e JavaScript para futuros desenvolvedores web. O aplicativo oferece diversas aulas interativas que permitem explorar e aprender sobre os fundamentos básicos e avançados do desenvolvimento web.",
				"Confira o site oficial: [codap.gabrielsimoesdeveloper.com.br](https://codap.gabrielsimoesdeveloper.com.br)",
				"[Repositório do GitHub](https://github.com/gabrielsimoest/Codap)",
			],
		},
		{
			kind: "gallery",
			orientation: "portrait",
			alt: "Captura de tela do aplicativo Codap",
			images: [
				require("../../assets/projects/Codap-1.webp"),
				require("../../assets/projects/Codap-2.webp"),
				require("../../assets/projects/Codap-4.webp"),
				require("../../assets/projects/Codap-5.webp"),
			],
		},
		{ kind: "video", youtubeId: "0AGsBIzTWEE", label: "Assistir ao vídeo do Codap" },
	],
};

export default codap;
