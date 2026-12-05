"use client";

import { YouTubeEmbed } from "@next/third-parties/google";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Image from "next/image";
import { Fragment, ReactNode, useEffect, useRef } from "react";
import FontelloIcon from "./shared/FontelloIcon";
import ExternalLink from "./shared/ExternalLink";
import { Project, ProjectBlock } from "@/app/content/projects";
import { gsap, Flip } from "@/app/utils/gsap";
import useReducedMotion from "@/app/utils/hooks/UseReducedMotion";

interface ModalProps {
	project: Project | null;
	/** Elemento que abriu o modal; o painel "cresce" a partir dele */
	origin: HTMLElement | null;
	onClose: () => void;
}

export default function ProjectModal({ project, origin, onClose }: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const morphRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (project && !dialog.open) {
			dialog.showModal();
			// O painel é o mesmo para todos os projetos: cada um abre do topo
			// (depois de aberto; fechado, o dialog não tem caixa para rolar)
			contentRef.current?.closest(".simplebar-content-wrapper")?.scrollTo(0, 0);
			document.body.style.overflowY = "hidden";

			if (!reducedMotion && morphRef.current) {
				const tl = gsap.timeline();
				if (origin) {
					// Painel parte do tamanho/posição da estrela clicada
					const fromVars = Flip.fit(morphRef.current, origin, {
						scale: true,
						getVars: true,
					}) as gsap.TweenVars;
					tl.from(morphRef.current, {
						...fromVars,
						duration: 0.7,
						ease: "expo.out",
						clearProps: "transform",
					});
				}
				tl.from(
					contentRef.current,
					{ autoAlpha: 0, y: 16, duration: 0.4, ease: "power2.out" },
					origin ? "-=0.35" : 0
				);
			}
		} else if (!project && dialog.open) {
			dialog.close();
		}
	}, [project, origin, reducedMotion]);

	const handleClose = () => {
		document.body.style.overflowY = "auto";
		onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="project-modal-title"
			onClose={handleClose}
			onClick={(ev) => {
				// Clique fora do painel (na área do próprio dialog) fecha o modal
				if (ev.target === ev.currentTarget) dialogRef.current?.close();
			}}
			className="project-dialog"
		>
			<div
				ref={morphRef}
				className="w-[94%] h-[92%] md:w-[80%] md:h-[85%] max-w-6xl"
			>
				<div className="relative minimalistic animated-shadow flex flex-col w-full h-full rounded-2xl bg-[#0f0c29]">
					<header className="flex items-center justify-between gap-4 px-5 md:px-10 pt-4 pb-3">
						<h2
							id="project-modal-title"
							className="font-bold text-3xl md:text-5xl text-cyan-400"
						>
							{project?.name}
						</h2>
						<button
							type="button"
							onClick={() => dialogRef.current?.close()}
							aria-label="Fechar projeto"
							className="flex items-center justify-center size-12 shrink-0 rounded-xl hover:bg-[#251f57] transition-colors"
						>
							<FontelloIcon
								name={"icon-cancel"}
								classStyling="text-3xl"
							/>
						</button>
					</header>
					<SimpleBar className="project-scroll flex-1 min-h-0">
						<div
							ref={contentRef}
							className="flex flex-col px-5 md:px-10 lg:px-24 pb-10 modal"
						>
							{project && <ProjectFacts project={project} />}
							{project?.body.map((block, i) => <Block key={i} block={block} />)}
						</div>
					</SimpleBar>
					<div className="md:hidden p-3 border-t border-[#251f57]">
						<button
							type="button"
							onClick={() => dialogRef.current?.close()}
							className="h-12 w-full rounded-xl text-lg font-bold bg-[#251f57] hover:bg-[#191442] transition-colors"
						>
							Fechar
						</button>
					</div>
				</div>
			</div>
		</dialog>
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
		</dl>
	);
}

/** Texto com as marcações do conteúdo: `*Nome*` (destaque) e `[texto](url)` (link) */
function RichText({ text }: { text: string }) {
	const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*[^*]+\*)/g);
	return (
		<>
			{parts.map((part, i) => {
				const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
				if (link) {
					return (
						<ExternalLink key={i} href={link[2]}>
							{link[1]}
						</ExternalLink>
					);
				}
				const strong = /^\*([^*]+)\*$/.exec(part);
				if (strong) {
					return (
						<span key={i} className="project">
							{strong[1]}
						</span>
					);
				}
				return <Fragment key={i}>{part}</Fragment>;
			})}
		</>
	);
}

const IMAGE_SIZES = {
	sm: "w-48 2xl:w-64",
	md: "w-64 lg:w-[400px]",
	lg: "w-full sm:w-[400px] 2xl:w-[600px]",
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
						loading="lazy"
						unoptimized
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
				loading="lazy"
				unoptimized
				style={decorative ? { filter: "drop-shadow(0 0 10px #00000070)" } : undefined}
			/>
			{text}
		</div>
	);
}
