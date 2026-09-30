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

export default function Technologies() {
	const technologiesRef = useHeaderAnchor("technologies");
	const revealRef = useRef<HTMLElement>(null);

	/**
	 * Cena 3 — a faixa: a palavra gigante atravessa o fundo, o título chega
	 * desfocado e as faixas de logos entram por lados opostos, continuando a
	 * deslizar com a rolagem (além do próprio loop do marquee).
	 */
	useGSAP(
		() => {
			const section = revealRef.current;
			if (!section) return;
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				const across = {
					trigger: section,
					start: "top bottom",
					end: "bottom top",
					scrub: 1,
				};
				gsap.fromTo(".tech-ghost", { xPercent: 10 }, { xPercent: -45, ease: "none", scrollTrigger: across });
				gsap.fromTo(".tech-row--main", { x: "-14vw" }, { x: "6vw", ease: "none", scrollTrigger: across });
				gsap.fromTo(".tech-row--other", { x: "14vw" }, { x: "-6vw", ease: "none", scrollTrigger: across });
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
					ease: "none",
					stagger: 0.2,
					scrollTrigger: { trigger: section, start: "top 70%", end: "top 20%", scrub: 1 },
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
				{/* Palavra gigante que atravessa o fundo com a rolagem */}
				<p aria-hidden="true" className="tech-ghost">
					Tecnologias
				</p>
				<div className="tech-heading wrapper relative !h-auto">
					<h2
						id="technologies-title"
						className="text-5xl md:text-6xl mb-6 font-bold text-violet-500"
					>
						Tecnologias
					</h2>
					<p
						className="text-2xl md:text-3xl leading-snug max-w-3xl"
					>
						Principais tecnologias que costumo trabalhar
					</p>
				</div>
				<div className="tech-row tech-row--main relative mt-8">
					<TechMarquee
						items={MAIN_TECHS}
						important
						direction="left"
						duration={38}
						label="Principais tecnologias"
					/>
				</div>
				<div className="tech-heading wrapper relative !h-auto mt-12">
					<p
						className="text-lg md:text-xl text-slate-300"
					>
						Outras tecnologias e linguagens que conheço
					</p>
				</div>
				<div className="tech-row tech-row--other relative mt-4">
					<TechMarquee
						items={OTHER_TECHS}
						direction="right"
						duration={52}
						label="Outras tecnologias e linguagens"
					/>
				</div>
			</section>
		</div>
	);
}
