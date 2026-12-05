import { useRef, useState } from "react";
import Timeline from "../components/Timeline";
import JourneyModal from "../components/JourneyModal";
import Carousel from "../components/carousel/Carousel";
import { JourneyEntry } from "../content/journey";
import type { Certificate } from "../content/certificates";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

interface Props {
	/** Itens em ordem de início (vêm de `content/journey`) */
	entries: JourneyEntry[];
	/** Certificados do carrossel (vêm de `content/certificates`); vazio esconde o bloco */
	certificates: Certificate[];
}

/**
 * Minha jornada: formação e experiência profissional numa trajetória de
 * missão (dados em `content/journey`, editados no Keystatic), com o painel "Ver mais" de cada item,
 * e os certificados logo depois.
 */
export default function Journey({ entries, certificates }: Props) {
	const journeyRef = useHeaderAnchor("journey");
	const stageRef = useRef<HTMLDivElement>(null);
	const [open, setOpen] = useState<{ entry: JourneyEntry; origin: HTMLElement } | null>(null);

	// O título chega de baixo, desfocado, amarrado à rolagem
	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.from(".journey-heading > *", {
					y: 80,
					opacity: 0,
					filter: "blur(10px)",
					stagger: 0.12,
					ease: "none",
					scrollTrigger: {
						trigger: stageRef.current,
						start: "top 90%",
						end: "top 25%",
						scrub: 1,
					},
				});
				// Certificados: título e carrossel sobem ao entrar
				gsap.from(".certificates > *", {
					y: 60,
					autoAlpha: 0,
					stagger: 0.12,
					ease: "power2.out",
					scrollTrigger: {
						trigger: ".certificates",
						start: "top 90%",
						end: "top 45%",
						scrub: 1,
					},
				});
			});
			return () => mm.revert();
		},
		// Escopo na seção inteira: os certificados ficam fora do palco
		{ scope: journeyRef }
	);

	return (
		<div id="journey" className="relative" ref={journeyRef}>
			<section aria-labelledby="journey-title">
				<div
					ref={stageRef}
					data-timeline-stage
					className="timeline-stage flex flex-col py-20 md:py-28"
				>
					<div className="journey-heading wrapper w-full !h-auto">
						<h2
							id="journey-title"
							className="text-5xl lg:text-6xl mb-3 font-bold text-cyan-400"
						>
							Minha jornada
						</h2>
						<p className="text-lg lg:text-xl my-1.5">
							Minha formação e meus trabalhos, do começo até hoje
						</p>
					</div>
					<Timeline entries={entries} onOpen={(entry, origin) => setOpen({ entry, origin })} />
				</div>

				{/* Fora do palco: a linha do tempo prende o palco no desktop, e o
				    bloco ficaria grudado na base da tela durante a cena */}
				{certificates.length > 0 && (
					<div className="certificates wrapper w-full !h-auto pt-8 md:pt-12 pb-20 md:pb-28">
							<h3 className="text-3xl md:text-4xl font-bold text-slate-50 mb-2">
								Certificados
							</h3>
							<p className="text-lg md:text-xl text-slate-300 mb-10">
								Cursos que complementam a formação
							</p>
							<Carousel slides={certificates} />
					</div>
				)}
			</section>
			<JourneyModal entry={open?.entry ?? null} origin={open?.origin ?? null} onClose={() => setOpen(null)} />
		</div>
	);
}
