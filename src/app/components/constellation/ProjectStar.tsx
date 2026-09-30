import Image from "next/image";
import { Project } from "./project-array";

interface Props {
	project: Project;
	/** Algum projeto está em destaque e este não está ligado a ele */
	dimmed: boolean;
	onOpen: (project: Project, origin: HTMLElement) => void;
	onActivate: (type: Project["type"] | null) => void;
	/** Versão menor para caber na constelação: a stack vira um painel no hover/foco */
	compact?: boolean;
}

function AwardIcon() {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="currentColor"
			aria-hidden="true"
		>
			<path d="M12 2l2.9 6.26 6.85.62-5.18 4.52 1.55 6.72L12 16.6l-6.12 3.52 1.55-6.72L2.25 8.88l6.85-.62z" />
		</svg>
	);
}

/**
 * Estrela da constelação de projetos: um botão acessível que mostra, já em
 * repouso, a arte, a plataforma, a stack e o prêmio do projeto.
 * O halo só acende no hover/foco (Halo Is Earned Rule).
 */
export default function ProjectStar({
	project,
	dimmed,
	onOpen,
	onActivate,
	compact = false,
}: Props) {
	return (
		<button
			type="button"
			data-star={project.type}
			aria-label={`Ver detalhes do projeto ${project.name}`}
			onClick={(ev) => onOpen(project, ev.currentTarget)}
			onPointerEnter={() => onActivate(project.type)}
			onPointerLeave={() => onActivate(null)}
			onFocus={() => onActivate(project.type)}
			onBlur={() => onActivate(null)}
			className={`project-star animated-shadow halo-dormant group relative block text-left rounded-2xl ${
				compact ? "project-star--compact w-52" : "w-64"
			} ${dimmed ? "is-dimmed" : ""}`}
		>
			<span className="relative block rounded-2xl bg-[#0f0c29]">
			<span
				className={`star-art relative flex items-end justify-center rounded-t-2xl ${
					compact ? "h-24" : "h-40"
				} ${
					project.cutout ? "overflow-visible" : "overflow-hidden"
				}`}
				style={{ backgroundColor: project.imageBackground }}
			>
				<Image
					src={project.image}
					alt=""
					aria-hidden
					unoptimized
					loading="lazy"
					className={`h-full w-full object-contain ${
						project.cutout ? "star-cutout" : ""
					}`}
				/>
			</span>
			<span className={`flex flex-col gap-2 ${compact ? "px-4 pt-3 pb-4" : "px-5 pt-4 pb-5"}`}>
				<span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
					<span className={`${compact ? "text-xl" : "text-2xl"} font-bold text-[#ededed] font-[family-name:var(--font-geist-mono)]`}>
						{project.name}
					</span>
					<span className="star-chip star-chip--platform">
						{project.platform}
					</span>
				</span>
				{!compact && (
					<span className="text-base leading-snug text-slate-300">
						{project.tagline}
					</span>
				)}
				{project.award && (
					<span className="flex items-center gap-1.5 text-sm font-bold text-rose-300">
						<AwardIcon />
						{project.award}
					</span>
				)}
				<span className="star-stack flex flex-wrap gap-1.5 pt-1">
					{project.stack.map((tech) => (
						<span key={tech} className="star-chip">
							{tech}
						</span>
					))}
				</span>
			</span>
			</span>
		</button>
	);
}
