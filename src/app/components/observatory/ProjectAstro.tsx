import Image from "next/image";
import { Project } from "@/app/content/projects";

interface Props {
	project: Project;
	/** Já passou pela lente: mostra a etiqueta de catálogo e recebe cliques */
	discovered: boolean;
	/** `origin` é a arte, de onde o modal cresce */
	onOpen: (project: Project, origin: HTMLElement) => void;
}

/**
 * Astro do observatório de Projetos: um botão real com a arte do projeto num
 * disco (halo só no hover/foco) e, depois de descoberto pela lente, a
 * etiqueta de catálogo em mono: código, nome, plataforma e, se houver, o
 * prêmio. O nome acessível é sempre completo, descoberto ou não.
 */
export default function ProjectAstro({ project, discovered, onOpen }: Props) {
	const facts = [project.catalog, project.name, project.platform].join(" · ");
	return (
		<button
			type="button"
			data-astro={project.slug}
			aria-label={`${facts}${project.award ? ` · ${project.award}` : ""}. Ver detalhes do projeto`}
			onClick={(ev) => {
				const art = ev.currentTarget.querySelector<HTMLElement>(".astro-art");
				onOpen(project, art ?? ev.currentTarget);
			}}
			className={`project-astro group ${discovered ? "is-discovered" : ""}`}
		>
			<span className="astro-art animated-shadow halo-dormant">
				<span
					className={`astro-disc ${project.cover.cutout ? "" : "overflow-hidden"}`}
					style={{ backgroundColor: project.cover.background }}
				>
					<Image
						src={project.cover.image}
						alt=""
						aria-hidden
						sizes="128px"
						loading="lazy"
						className={project.cover.cutout ? "astro-cutout" : "h-full w-full object-cover"}
					/>
				</span>
			</span>
			<span aria-hidden="true" className="astro-tag">
				<span>{facts}</span>
				{project.award && <span className="astro-tag__award">{project.award}</span>}
			</span>
		</button>
	);
}
