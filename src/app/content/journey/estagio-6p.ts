import { JourneyEntry } from "./types";

const estagio6p: JourneyEntry = {
	slug: "estagio-6p",
	kind: "job",
	title: "Estágio em TI · Desenvolvimento",
	role: "Estagiário de TI",
	place: "6P Marketing e Propaganda",
	start: "2026-07",
	summary: "Desenvolvimento de sistemas, sites e soluções tecnológicas para a empresa.",
	details: [
		"Atuo principalmente no desenvolvimento de sistemas, sites e soluções tecnológicas para a *6P Marketing e Propaganda*, da manutenção do que já existe à criação de soluções novas.",
	],
	highlights: [
		"Manutenção do site da empresa.",
		"Desenvolvimento de novas soluções tecnológicas, como o sistema de chamada da empresa.",
		"Infraestrutura do portal da empresa: CI/CD com deploy blue-green e failover automático, com redundância ativo-passivo.",
	],
	stack: ["React", "TypeScript", "PHP", "Laravel", "n8n", "Cloudflare", "AWS"],
};

export default estagio6p;
