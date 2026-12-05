/**
 * Logos de tecnologia disponíveis (um SVG em `assets/logos/` e uma entrada no
 * `logoMap` do `LogoLink` para cada nome). É a lista que o admin oferece.
 */
export const LOGO_NAMES = [
	"c",
	"cpp",
	"css",
	"electron",
	"expo",
	"golang",
	"html",
	"java",
	"javascript",
	"mysql",
	"php",
	"next",
	"python",
	"react",
	"react-native",
	"sass",
	"sqlite",
	"tailwind",
	"typescript",
	"vite",
	"vue",
] as const;

export type LogoName = (typeof LOGO_NAMES)[number];

export const LOGO_LABELS: Record<LogoName, string> = {
	c: "C",
	cpp: "C++",
	css: "CSS",
	electron: "Electron",
	expo: "Expo",
	golang: "Go",
	html: "HTML",
	java: "Java",
	javascript: "JavaScript",
	mysql: "MySQL",
	php: "PHP",
	next: "Next.js",
	python: "Python",
	react: "React",
	"react-native": "React Native",
	sass: "Sass",
	sqlite: "SQLite",
	tailwind: "Tailwind CSS",
	typescript: "TypeScript",
	vite: "Vite",
	vue: "Vue.js",
};
