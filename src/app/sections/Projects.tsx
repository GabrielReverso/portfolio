import { useRef, useState } from "react";
import ProjectModal from "../components/ProjectModal";
import ExternalLink from "../components/shared/ExternalLink";
import FontelloIcon from "../components/shared/FontelloIcon";
import ProjectObservatory from "../components/observatory/ProjectObservatory";
import { Project } from "../content/projects";
import type { SiteContact } from "../content/contact";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

interface Props {
	contact: SiteContact;
	/** Projetos em ordem, lidos do CMS no servidor (`content/projects`) */
	projects: Project[];
}

export default function Projects({ contact, projects }: Props) {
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
					opacity: 0,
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
						data-observatory-stage
						className="projects-stage flex flex-col py-20"
					>
						<div className="projects-heading relative z-10 wrapper w-full !h-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
							<div>
							<h2
								id="projects-title"
								className="text-5xl md:text-6xl text-cyan-500 font-bold mb-4"
							>
								Projetos
							</h2>
							<p className="text-2xl md:text-3xl leading-normal max-w-3xl">
								Os projetos mais importantes de que participei,
								observados e catalogados um a um
							</p>
							</div>
							<ExternalLink
								href={contact.github}
								className="flex shrink-0 items-center justify-center gap-1 h-14 w-full lg:w-64 rounded-xl text-lg font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
							>
								<FontelloIcon name={"icon-github-circled"} classStyling="text-2xl" />
								Todos no GitHub
							</ExternalLink>
						</div>
						<ProjectObservatory
							projects={projects}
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
