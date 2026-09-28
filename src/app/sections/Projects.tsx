import { useState } from "react";
import FontelloIcon from "../components/shared/FontelloIcon";
import ExternalLink from "../components/shared/ExternalLink";
import ProjectModal from "../components/ProjectModal";
import ProjectConstellation from "../components/constellation/ProjectConstellation";
import { Project } from "../components/constellation/project-array";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";

export default function Projects() {
	const [openProject, setOpenProject] = useState<{
		project: Project;
		origin: HTMLElement;
	} | null>(null);

	const projectRef = useHeaderAnchor("projects");

	return (
		<>
			<ProjectModal
				project={openProject?.project ?? null}
				origin={openProject?.origin ?? null}
				onClose={() => setOpenProject(null)}
			/>
			<div className="bg-slate-950" ref={projectRef}>
				<section
					id="projects"
					aria-labelledby="projects-title"
					className="w-screen h-fit py-20"
				>
					<div className="wrapper flex flex-col items-center pt-10">
						<h2
							id="projects-title"
							className="text-5xl md:text-6xl text-cyan-500 font-bold mb-8"
						>
							Projetos
						</h2>
						<p className="text-center text-2xl md:text-3xl leading-snug max-w-3xl">
							Uma constelação dos projetos mais importantes de que
							participei, ligados pelo que têm em comum
						</p>
						<ProjectConstellation
							onOpen={(project, origin) =>
								setOpenProject({ project, origin })
							}
						/>
						<ExternalLink
							href="https://github.com/GabrielReverso"
							className="flex items-center justify-center gap-1 h-16 w-full md:w-80 mt-4 rounded-xl text-xl font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
						>
							<FontelloIcon
								name={"icon-github-circled"}
								classStyling="text-2xl"
							/>
							Todos no GitHub
						</ExternalLink>
					</div>
				</section>
			</div>
		</>
	);
}
