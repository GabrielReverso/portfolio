import ExternalLink from "./ExternalLink";
import Image from "next/image";

interface Props {
	important?: boolean;
	/** Cópia visual (ex.: segunda volta do marquee): fora da ordem de foco */
	decorative?: boolean;
	link: string;
	logoName:
		| "c"
		| "cpp"
		| "css"
		| "electron"
		| "expo"
		| "golang"
		| "html"
		| "java"
		| "javascript"
		| "mysql"
		| "php"
		| "next"
		| "python"
		| "react"
		| "react-native"
		| "sass"
		| "sqlite"
		| "tailwind"
		| "typescript"
		| "vite"
		| "vue";
}

const logoLabels: Record<Props["logoName"], string> = {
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

/** Logos escuros sobre transparente: invertidos para aparecer no fundo escuro */
const INVERTED_LOGOS = new Set<Props["logoName"]>(["next"]);

const logoMap = {
	c: require("../../assets/logos/c-1.svg"),
	cpp: require("../../assets/logos/c.svg"),
	css: require("../../assets/logos/css-3.svg"),
	electron: require("../../assets/logos/electron-1.svg"),
	expo: require("../../assets/logos/expo-go-app.svg"),
	golang: require("../../assets/logos/golang-1.svg"),
	html: require("../../assets/logos/html-1.svg"),
	java: require("../../assets/logos/java-4.svg"),
	javascript: require("../../assets/logos/javascript.svg"),
	mysql: require("../../assets/logos/mysql-ar21.svg"),
	php: require("../../assets/logos/new-php-logo.svg"),
	next: require("../../assets/logos/nextjs.svg"),
	python: require("../../assets/logos/python-5.svg"),
	react: require("../../assets/logos/react-2.svg"),
	"react-native": require("../../assets/logos/react-native-1.svg"),
	sass: require("../../assets/logos/sass-1.svg"),
	sqlite: require("../../assets/logos/sqlite.svg"),
	tailwind: require("../../assets/logos/tailwind-css-2.svg"),
	typescript: require("../../assets/logos/typescript.svg"),
	vite: require("../../assets/logos/vitejs.svg"),
	vue: require("../../assets/logos/vue-9.svg"),
};

/**
 * Logo de tecnologia num bloco ("tecla") da faixa de tecnologias. Principal:
 * bloco maior, marca em cor plena. Secundário: bloco menor, marca em tons de
 * cinza e mais apagado; no hover/foco a cor volta. Abre o site da tecnologia
 * em nova aba.
 */
export default function LogoLink({
	link,
	logoName,
	important = false,
	decorative = false,
}: Props) {
	return (
		<ExternalLink
			href={link}
			tabIndex={decorative ? -1 : undefined}
			className={`logo-link flex shrink-0 items-center justify-center rounded-xl ${
				important
					? "logo-link--main gap-3 md:gap-4 h-20 md:h-24 min-w-44 md:min-w-56 px-6 md:px-8"
					: "logo-link--muted gap-2.5 h-14 md:h-16 min-w-32 md:min-w-40 px-5"
			}`}
		>
			<Image
				className={`logo-link__mark w-auto ${
					INVERTED_LOGOS.has(logoName) ? "logo-link__mark--invert" : ""
				} ${important ? "h-9 md:h-11" : "h-6 md:h-7"}`}
				src={logoMap[logoName]}
				alt=""
				loading="lazy"
				unoptimized
			/>
			<span
				className={`whitespace-nowrap ${
					important
						? "text-lg md:text-2xl font-bold tracking-tight"
						: "text-sm md:text-base font-[family-name:var(--font-geist-mono)]"
				}`}
			>
				{logoLabels[logoName]}
			</span>
		</ExternalLink>
	);
}
