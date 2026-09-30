import { useRef, useState } from "react";
import ProjectModal from "../components/ProjectModal";
import ProjectVoyage from "../components/constellation/ProjectVoyage";
import { Project } from "../components/constellation/project-array";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

export default function Projects() {
	const [openProject, setOpenProject] = useState<{
		project: Project;
		origin: HTMLElement;
	} | null>(null);

	const projectRef = useHeaderAnchor("projects");
	const stageRef = useRef<HTMLDivElement>(null);

	// O título chega de baixo, desfocado, amarrado à rolagem
	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.from(".projects-heading > *", {
					y: 80,
					autoAlpha: 0,
					filter: "blur(10px)",
					stagger: 0.15,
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
		<>
			<ProjectModal
				project={openProject?.project ?? null}
				origin={openProject?.origin ?? null}
				onClose={() => setOpenProject(null)}
			/>
			<div className="relative" ref={projectRef}>
				<section id="projects" aria-labelledby="projects-title">
					<div
						ref={stageRef}
						data-voyage-stage
						className="projects-stage flex flex-col py-20"
					>
						<div className="projects-heading wrapper w-full !h-auto">
							<h2
								id="projects-title"
								className="text-5xl md:text-6xl text-cyan-500 font-bold mb-4"
							>
								Projetos
							</h2>
							<p className="text-2xl md:text-3xl leading-snug max-w-3xl">
								Uma constelação dos projetos mais importantes de que
								participei, ligados pelo que têm em comum
							</p>
						</div>
						<ProjectVoyage
							onOpen={(project, origin) =>
								setOpenProject({ project, origin })
							}
						/>
					</div>
				</section>
			</div>
		</>
	);
}
