import { useRef } from "react";
import TechMarquee from "../components/TechMarquee";
import type { TechItem } from "../content/technologies";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

interface Props {
	/** Faixa principal, em destaque */
	main: TechItem[];
	/** Faixas secundárias (já divididas), menores e mais apagadas */
	rows: TechItem[][];
}

export default function Technologies({ main, rows }: Props) {
	const technologiesRef = useHeaderAnchor("technologies");
	const revealRef = useRef<HTMLElement>(null);

	/**
	 * Cena da faixa: o título chega desfocado (amarrado à rolagem) e a esteira
	 * de blocos entra uma única vez, em tempo fixo (faixas deslizando de lados
	 * opostos até o lugar), não importa a velocidade da rolagem. Depois disso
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
					opacity: 0,
					filter: "blur(10px)",
					stagger: 0.12,
					ease: "none",
					scrollTrigger: { trigger: section, start: "top 85%", end: "top 35%", scrub: 1 },
				});
				// As faixas entram uma vez, com duração fixa: amarradas à rolagem, elas
				// chegavam de uma vez quando se descia rápido
				gsap.from(".tech-row", {
					autoAlpha: 0,
					x: (i: number) => (i % 2 === 0 ? "-8vw" : "8vw"),
					duration: 1.4,
					ease: "power2.out",
					stagger: 0.18,
					scrollTrigger: { trigger: ".tech-band", start: "top 85%", once: true },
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
							items={main}
							important
							direction="left"
							duration={48}
							repeat={2}
							label="Principais tecnologias"
						/>
					</div>
					{rows.map((row, i) => (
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


			</section>
		</div>
	);
}
