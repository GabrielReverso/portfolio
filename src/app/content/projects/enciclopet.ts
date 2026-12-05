import { ProjectEntry } from "./types";

const enciclopet: ProjectEntry = {
	slug: "enciclopet",
	name: "Enciclopet",
	tagline: "Guia de raças de cães e gatos para Android e iOS",
	platform: "Android + iOS",
	stack: ["React Native", "Expo"],
	team: ["Gabriel Reverso Pereira", "Antony Lampa"],
	award: "Finalista · 18º desafio UNAERP",
	links: [{ label: "Vídeo", url: "https://www.youtube.com/watch?v=dbHEjlDOqZY" }],
	cover: { image: require("../../assets/Enciclopet.webp"), background: "#e3dcd6", cutout: false },
	body: [
		{
			kind: "text",
			paragraphs: [
				"*Enciclopet* é um aplicativo guia de raças multiplataforma desenvolvido em React Native e Expo por [Gabriel Reverso Pereira](https://www.linkedin.com/in/gabriel-reverso-pereira) e [Antony Lampa](https://www.linkedin.com/in/antony-lampa-a834a32ab/) como proposta para o 18º desafio da engenharia da computação na Universidade de Ribeirão Preto (UNAERP), chegando às finais do desafio.",
				"O aplicativo contém mais de 50 raças de cães e gatos para os usuários explorarem e descobrirem. Além disso, possui uma seção dedicada às doenças mais comuns que os pets podem ter.",
			],
		},
		{
			kind: "gallery",
			orientation: "portrait",
			alt: "Captura de tela do aplicativo Enciclopet",
			images: [
				require("../../assets/projects/Enciclopet-1.webp"),
				require("../../assets/projects/Enciclopet-3.webp"),
				require("../../assets/projects/Enciclopet-4.webp"),
				require("../../assets/projects/Enciclopet-2.webp"),
			],
		},
		{ kind: "video", youtubeId: "dbHEjlDOqZY", label: "Assistir ao vídeo do Enciclopet" },
	],
};

export default enciclopet;
