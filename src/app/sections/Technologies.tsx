import { useRef } from "react";
import TechMarquee, { TechItem } from "../components/TechMarquee";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

const MAIN_TECHS: TechItem[] = [
	{ logoName: "react", link: "https://react.dev" },
	{ logoName: "react-native", link: "https://reactnative.dev" },
	{ logoName: "next", link: "https://nextjs.org" },
	{ logoName: "typescript", link: "https://www.typescriptlang.org" },
	{ logoName: "javascript", link: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript" },
	{ logoName: "tailwind", link: "https://tailwindcss.com" },
	{ logoName: "html", link: "https://developer.mozilla.org/pt-BR/docs/Web/HTML" },
	{ logoName: "css", link: "https://developer.mozilla.org/pt-BR/docs/Web/CSS" },
];

const OTHER_TECHS: TechItem[] = [
	{ logoName: "vue", link: "https://vuejs.org" },
	{ logoName: "vite", link: "https://vite.dev" },
	{ logoName: "electron", link: "https://www.electronjs.org" },
	{ logoName: "expo", link: "https://expo.dev" },
	{ logoName: "c", link: "https://pt.wikipedia.org/wiki/C_(linguagem_de_programação)" },
	{ logoName: "cpp", link: "https://pt.wikipedia.org/wiki/C%2B%2B" },
	{ logoName: "golang", link: "https://go.dev" },
	{ logoName: "python", link: "https://www.python.org" },
	{ logoName: "java", link: "https://www.java.com/pt-BR/" },
	{ logoName: "php", link: "https://www.php.net" },
	{ logoName: "mysql", link: "https://www.mysql.com" },
	{ logoName: "sqlite", link: "https://www.sqlite.org" },
	{ logoName: "sass", link: "https://sass-lang.com" },
];

// Os secundários se dividem em duas faixas menores, abaixo da principal
const OTHER_ROWS = [OTHER_TECHS.slice(0, 7), OTHER_TECHS.slice(7)];

export default function Technologies() {
	const technologiesRef = useHeaderAnchor("technologies");
	const revealRef = useRef<HTMLElement>(null);

	/**
	 * Cena da faixa: o título chega desfocado e a esteira de blocos entra uma
	 * única vez (faixas deslizando de lados opostos até o lugar). Depois disso
	 * a rolagem não mexe mais nas faixas: só o loop constante do marquee.
	 */
	useGSAP(
		() => {
			const section = revealRef.current;
			if (!section) return;
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.from(".tech-heading > *", {
					y: 70,
					autoAlpha: 0,
					filter: "blur(10px)",
					stagger: 0.12,
					ease: "none",
					scrollTrigger: { trigger: section, start: "top 85%", end: "top 35%", scrub: 1 },
				});
				gsap.from(".tech-row", {
					autoAlpha: 0,
					x: (i: number) => (i % 2 === 0 ? "-8vw" : "8vw"),
					ease: "power2.out",
					stagger: 0.12,
					scrollTrigger: { trigger: ".tech-band", start: "top 90%", end: "top 45%", scrub: 1 },
				});
			});
			return () => mm.revert();
		},
		{ scope: revealRef }
	);

	return (
		<div id="technologies" className="relative" ref={technologiesRef}>
			<section
				ref={revealRef}
				aria-labelledby="technologies-title"
				className="relative w-full py-20 md:py-28 overflow-hidden"
			>
				<div className="tech-heading wrapper relative !h-auto">
					<h2
						id="technologies-title"
						className="text-5xl md:text-6xl mb-6 font-bold text-cyan-400"
					>
						Tecnologias
					</h2>
					<p className="text-2xl md:text-3xl leading-snug max-w-3xl">
						Principais tecnologias que costumo trabalhar
					</p>
				</div>

				{/* Esteira inclinada: a faixa de cima é a stack principal; as de
				    baixo, menores e mais apagadas, as demais tecnologias */}
				<div className="tech-band mt-16 md:mt-24 py-6">
					<div className="tech-row">
						<TechMarquee
							items={MAIN_TECHS}
							important
							direction="left"
							duration={48}
							repeat={2}
							label="Principais tecnologias"
						/>
					</div>
					{OTHER_ROWS.map((row, i) => (
						<div key={i} className="tech-row">
							<TechMarquee
								items={row}
								direction={i === 0 ? "right" : "left"}
								duration={i === 0 ? 62 : 70}
								repeat={2}
								label={
									i === 0
										? "Outras tecnologias e linguagens"
										: "Outras tecnologias e linguagens (continuação)"
								}
							/>
						</div>
					))}
				</div>

				<p className="tech-heading wrapper relative !h-auto mt-12 md:mt-16 text-sm md:text-base text-slate-400 font-[family-name:var(--font-geist-mono)]">
					Em destaque, a stack principal · abaixo, outras tecnologias e linguagens que conheço
				</p>
			</section>
		</div>
	);
}
