"use client";

import { YouTubeEmbed } from "@next/third-parties/google";
import Image from "next/image";
import { ReactNode } from "react";
import ExternalLink from "./shared/ExternalLink";
import MorphDialog from "./shared/MorphDialog";
import RichText from "./shared/RichText";
import { Project, ProjectBlock } from "@/app/content/projects";

interface ModalProps {
	project: Project | null;
	/** Elemento que abriu o modal; o painel "cresce" a partir dele */
	origin: HTMLElement | null;
	onClose: () => void;
}

export default function ProjectModal({ project, origin, onClose }: ModalProps) {
	return (
		<MorphDialog
			open={project !== null}
			origin={origin}
			title={project?.name}
			titleId="project-modal-title"
			closeLabel="Fechar projeto"
			onClose={onClose}
			contentClassName="flex flex-col px-5 md:px-10 lg:px-24 pb-10"
		>
			{project && <ProjectFacts project={project} />}
			{project?.body.map((block, i) => <Block key={i} block={block} />)}
		</MorphDialog>
	);
}

/** Faixa de fatos no topo do modal: o essencial antes do texto corrido */
function ProjectFacts({ project }: { project: Project }) {
	return (
		<dl className="project-facts grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-4 py-5 mb-8 border-y border-[#251f57]">
			<div>
				<dt>Plataforma</dt>
				<dd>{project.platform}</dd>
			</div>
			<div>
				<dt>Stack</dt>
				<dd className="flex flex-wrap gap-1.5">
					{project.stack.map((tech) => (
						<span key={tech} className="fact-chip">
							{tech}
						</span>
					))}
				</dd>
			</div>
			<div>
				<dt>{project.award ? "Resultado" : "Equipe"}</dt>
				<dd>{project.award ?? project.team.join(", ")}</dd>
			</div>
			{project.links.length > 0 && (
				<div>
					<dt>Links</dt>
					<dd className="flex flex-wrap gap-x-4 gap-y-1">
						{project.links.map((link) => (
							<ExternalLink key={link.url} href={link.url}>
								{link.label}
							</ExternalLink>
						))}
					</dd>
				</div>
			)}
		</dl>
	);
}

const IMAGE_SIZES = {
	sm: "w-48 2xl:w-64",
	md: "w-64 lg:w-[400px]",
	lg: "w-full sm:w-[400px] 2xl:w-[600px]",
};

/** Largura real de cada tamanho (espelha IMAGE_SIZES), para o navegador pedir o arquivo certo */
const IMAGE_SIZES_ATTR = {
	sm: "(min-width: 1536px) 256px, 192px",
	md: "(min-width: 1024px) 400px, 256px",
	lg: "(min-width: 1536px) 600px, (min-width: 640px) 400px, 100vw",
};

const GALLERY_SIZES_ATTR = {
	portrait: "260px",
	landscape: "(min-width: 768px) 45vw, 100vw",
};

const GALLERY_IMAGES = {
	portrait: "h-[420px] w-auto max-w-full",
	landscape: "h-auto w-full md:w-[45%]",
};

/** Um bloco do corpo do modal (ver ProjectBlock em content/projects/types.ts) */
function Block({ block }: { block: ProjectBlock }) {
	if (block.kind === "video") {
		return (
			<div className="w-full max-w-[700px] self-center my-10">
				<YouTubeEmbed videoid={block.youtubeId} width={700} playlabel={block.label} />
			</div>
		);
	}

	if (block.kind === "gallery") {
		return (
			<div className="flex flex-row flex-wrap items-center justify-center gap-10 my-10">
				{block.images.map((src, n) => (
					<Image
						key={n}
						className={`${GALLERY_IMAGES[block.orientation]} rounded-xl shadow-lg shadow-black`}
						src={src}
						alt={block.alt}
						sizes={GALLERY_SIZES_ATTR[block.orientation]}
						loading="lazy"
					/>
				))}
			</div>
		);
	}

	const text: ReactNode = (
		<div className="flex flex-col gap-5 my-auto">
			{block.paragraphs.map((paragraph, n) => (
				<p key={n} className="text-lg md:text-2xl break-words">
					<RichText text={paragraph} />
				</p>
			))}
			{block.list && (
				<ul className="text-lg md:text-2xl list-inside list-disc pl-5 marker:text-blue-500">
					{block.list.map((item) => (
						<li key={item}>
							<RichText text={item} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
	if (!block.image) return <div className="mb-10">{text}</div>;

	const { src, alt, size } = block.image;
	const decorative = !alt;
	return (
		<div
			className={`flex flex-col-reverse gap-6 xl:gap-10 mb-12 ${
				block.imageSide === "end" ? "xl:flex-row-reverse" : "xl:flex-row"
			}`}
		>
			<Image
				className={`self-center h-auto shrink-0 rounded-xl ${IMAGE_SIZES[size]} ${
					decorative ? "" : "shadow-lg shadow-black"
				}`}
				src={src}
				alt={alt ?? ""}
				aria-hidden={decorative || undefined}
				sizes={IMAGE_SIZES_ATTR[size]}
				loading="lazy"
				style={decorative ? { filter: "drop-shadow(0 0 10px #00000070)" } : undefined}
			/>
			{text}
		</div>
	);
}
