import { useRef } from "react";
import Timeline, { Milestone } from "../components/Timeline";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

/** Trajetória acadêmica e profissional, em ordem cronológica */
const MILESTONES: Milestone[] = [
	{
		type: "academic",
		title: "Técnico em automação industrial",
		description: "Ensino técnico integrado ao médio",
		start: 2018,
		end: 2020,
		local: "ETEC José Martimiano da Silva",
	},
	{
		type: "academic",
		title: "Engenharia da computação",
		description: "Bacharel",
		start: 2022,
		end: 2026,
		local: "Universidade de Ribeirão Preto - UNAERP",
	},
	{
		type: "job",
		title: "Desenvolvimento do site JAL Corp",
		description: "Freelancer",
		start: 2025,
		end: 2025,
	},
];

export default function Curriculum() {
	const curriculumRef = useHeaderAnchor("curriculum");
	const stageRef = useRef<HTMLDivElement>(null);

	// O título chega de baixo, desfocado, amarrado à rolagem
	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.from(".curriculum-heading > *", {
					y: 80,
					autoAlpha: 0,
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
			});
			return () => mm.revert();
		},
		{ scope: stageRef }
	);

	return (
		<div id="curriculum" className="relative" ref={curriculumRef}>
			<section aria-labelledby="curriculum-title">
				<div
					ref={stageRef}
					data-timeline-stage
					className="timeline-stage flex flex-col py-20 md:py-28"
				>
					<div className="curriculum-heading wrapper w-full !h-auto">
						<p className="text-2xl lg:text-3xl mb-2 font-bold">Saiba mais</p>
						<h2
							id="curriculum-title"
							className="text-5xl lg:text-6xl mb-3 font-bold text-cyan-400"
						>
							Meu Currículo
						</h2>
						<p className="text-lg lg:text-xl my-1.5">
							Veja minha experiência acadêmica e profissional
						</p>
					</div>
					<Timeline milestones={MILESTONES} />
				</div>
			</section>
			{/* Seção de certificados desativada (componentes em components/carousel/):
			<section className="w-screen h-fit pt-16 pb-36">
				<div className="wrapper flex flex-col pt-10">
					<h2 className="text-5xl lg:text-6xl text-center mb-16 font-bold text-cyan-400">
						Certificados
					</h2>
					<Carousel />
				</div>
			</section> */}
		</div>
	);
}
