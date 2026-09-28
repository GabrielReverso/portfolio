"use client";

import { CSSProperties, useMemo, useRef, useState } from "react";
import ProjectStar from "./ProjectStar";
import projects, {
	connections,
	Project,
	ProjectType,
} from "./project-array";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";

interface Props {
	onOpen: (project: Project, origin: HTMLElement) => void;
}

interface Edge {
	from: ProjectType;
	to: ProjectType;
	reason: string;
	/** 0 → 1: quanto da linha já foi "desenhado" */
	progress: number;
}

interface Star {
	x: number;
	y: number;
	r: number;
	phase: number;
	speed: number;
}

const DESKTOP_QUERY = "(min-width: 1280px)";

/**
 * Constelação de projetos: um canvas desenha o céu e as ligações entre
 * projetos que compartilham algo real (stack, desafio, parceria), e as
 * estrelas são botões HTML por cima. No desktop (xl+) a constelação usa as
 * posições de project-array; abaixo disso vira um caminho vertical.
 */
export default function ProjectConstellation({ onOpen }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const labelsRef = useRef<HTMLCanvasElement>(null);
	const [active, setActive] = useState<ProjectType | null>(null);
	const activeRef = useRef<ProjectType | null>(null);
	const redrawRef = useRef<() => void>(() => {});

	const related = useMemo(() => {
		if (!active) return null;
		const set = new Set<ProjectType>([active]);
		connections.forEach((c) => {
			if (c.from === active) set.add(c.to);
			if (c.to === active) set.add(c.from);
		});
		return set;
	}, [active]);

	const activate = (type: ProjectType | null) => {
		activeRef.current = type;
		setActive(type);
		redrawRef.current();
	};

	useGSAP(
		() => {
			const root = rootRef.current;
			const canvas = canvasRef.current;
			const ctx = canvas?.getContext("2d");
			// Rótulos das ligações ficam num canvas acima das estrelas
			const labelsCanvas = labelsRef.current;
			const labelCtx = labelsCanvas?.getContext("2d");
			if (!root || !canvas || !ctx || !labelsCanvas || !labelCtx) return;

			const reduceMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)"
			).matches;
			const desktopQuery = window.matchMedia(DESKTOP_QUERY);

			let width = 0;
			let height = 0;
			let stars: Star[] = [];
			const centers = new Map<
				ProjectType,
				{ x: number; y: number; hw: number; hh: number }
			>();
			let revealed = reduceMotion;
			// O canvas não resolve var(); usa o nome real da fonte do next/font
			const monoFamily =
				getComputedStyle(root)
					.getPropertyValue("--font-geist-mono")
					.trim() || "monospace";

			const buildEdges = (): Edge[] => {
				if (desktopQuery.matches) {
					return connections.map((c) => ({
						...c,
						progress: revealed ? 1 : 0,
					}));
				}
				// Mobile/tablet: uma trilha ligando as estrelas na ordem de leitura
				return projects.slice(1).map((p, i) => ({
					from: projects[i].type,
					to: p.type,
					reason: "",
					progress: revealed ? 1 : 0,
				}));
			};
			let edges = buildEdges();

			const measure = () => {
				const rect = root.getBoundingClientRect();
				width = rect.width;
				height = rect.height;
				const dpr = Math.min(window.devicePixelRatio || 1, 2);
				[canvas, labelsCanvas].forEach((c) => {
					c.width = Math.round(width * dpr);
					c.height = Math.round(height * dpr);
				});
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				labelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

				root.querySelectorAll<HTMLElement>("[data-star]").forEach((el) => {
					const r = el.getBoundingClientRect();
					centers.set(el.dataset.star as ProjectType, {
						x: r.left - rect.left + r.width / 2,
						y: r.top - rect.top + r.height / 2,
						hw: r.width / 2,
						hh: r.height / 2,
					});
				});

				const count = Math.min(220, Math.round((width * height) / 7000));
				stars = Array.from({ length: count }, () => ({
					x: gsap.utils.random(0, width),
					y: gsap.utils.random(0, height),
					r: gsap.utils.random(0.4, 1.6),
					phase: gsap.utils.random(0, Math.PI * 2),
					speed: gsap.utils.random(0.6, 1.8),
				}));
			};

			const draw = (time = 0) => {
				ctx.clearRect(0, 0, width, height);
				labelCtx.clearRect(0, 0, width, height);

				stars.forEach((s) => {
					const twinkle = reduceMotion
						? 0
						: Math.sin(time * s.speed + s.phase) * 0.3;
					ctx.globalAlpha = gsap.utils.clamp(0.1, 0.9, 0.45 + twinkle);
					ctx.fillStyle = "#ededed";
					ctx.beginPath();
					ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
					ctx.fill();
				});
				ctx.globalAlpha = 1;

				const current = activeRef.current;
				edges.forEach((edge) => {
					const a = centers.get(edge.from);
					const b = centers.get(edge.to);
					if (!a || !b || edge.progress <= 0) return;

					const lit =
						current !== null &&
						(edge.from === current || edge.to === current);
					const endX = a.x + (b.x - a.x) * edge.progress;
					const endY = a.y + (b.y - a.y) * edge.progress;

					ctx.strokeStyle = lit
						? "rgba(153, 246, 255, 0.95)"
						: current
						? "rgba(153, 246, 255, 0.12)"
						: "rgba(153, 246, 255, 0.4)";
					ctx.lineWidth = lit ? 2 : 1.25;
					ctx.beginPath();
					ctx.moveTo(a.x, a.y);
					ctx.lineTo(endX, endY);
					ctx.stroke();

					// Rótulo com o que os dois projetos compartilham
					if (lit && edge.reason && edge.progress === 1) {
						// Centro do trecho visível da linha (entre as bordas dos cards)
						const dx = Math.abs(b.x - a.x) || 0.001;
						const dy = Math.abs(b.y - a.y) || 0.001;
						const exitA = Math.min(a.hw / dx, a.hh / dy);
						const enterB = 1 - Math.min(b.hw / dx, b.hh / dy);
						const t = exitA < enterB ? (exitA + enterB) / 2 : 0.5;
						const mx = a.x + (b.x - a.x) * t;
						const my = a.y + (b.y - a.y) * t;
						labelCtx.font = `600 13px ${monoFamily}`;
						const w = labelCtx.measureText(edge.reason).width + 18;
						labelCtx.fillStyle = "rgba(15, 12, 41, 0.95)";
						labelCtx.strokeStyle = "rgba(153, 246, 255, 0.6)";
						labelCtx.lineWidth = 1;
						labelCtx.beginPath();
						labelCtx.roundRect(mx - w / 2, my - 14, w, 28, 8);
						labelCtx.fill();
						labelCtx.stroke();
						labelCtx.fillStyle = "#99f6ff";
						labelCtx.textAlign = "center";
						labelCtx.textBaseline = "middle";
						labelCtx.fillText(edge.reason, mx, my + 1);
					}
				});
			};

			const tick = (time: number) => draw(time);
			redrawRef.current = () => {
				if (reduceMotion) draw();
			};

			measure();
			draw();

			// Só anima o céu enquanto a seção está visível
			ScrollTrigger.create({
				trigger: root,
				start: "top bottom",
				end: "bottom top",
				onToggle: (self) => {
					if (reduceMotion) return;
					if (self.isActive) gsap.ticker.add(tick);
					else gsap.ticker.remove(tick);
				},
			});

			if (!reduceMotion) {
				const tl = gsap.timeline({
					scrollTrigger: { trigger: root, start: "top 70%", once: true },
					onComplete: () => {
						revealed = true;
					},
				});
				tl.from("[data-star]", {
					autoAlpha: 0,
					y: 48,
					scale: 0.92,
					duration: 1,
					ease: "expo.out",
					stagger: 0.12,
					clearProps: "opacity,visibility,transform",
				}).to(
					edges,
					{
						progress: 1,
						duration: 0.8,
						ease: "power2.inOut",
						stagger: 0.14,
					},
					"-=0.7"
				);
			}

			const resizeObserver = new ResizeObserver(() => {
				measure();
				draw();
			});
			resizeObserver.observe(root);

			const onBreakpoint = () => {
				// Após trocar de layout as linhas já aparecem completas
				revealed = true;
				edges = buildEdges();
				measure();
				draw();
			};
			desktopQuery.addEventListener("change", onBreakpoint);

			return () => {
				gsap.ticker.remove(tick);
				resizeObserver.disconnect();
				desktopQuery.removeEventListener("change", onBreakpoint);
			};
		},
		{ scope: rootRef }
	);

	return (
		<div
			ref={rootRef}
			className="relative isolate w-full py-10 xl:py-0 xl:mt-6 xl:h-[1000px]"
		>
			<canvas
				ref={canvasRef}
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 h-full w-full"
			/>
			<ul className="relative flex flex-col gap-16 xl:block xl:h-full">
				{projects.map((project, i) => (
					<li
						key={project.type}
						className={`constellation-slot ${
							i % 2 === 0 ? "self-start" : "self-end"
						}`}
						style={
							{
								"--star-x": `${project.position.x}%`,
								"--star-y": `${project.position.y}%`,
							} as CSSProperties
						}
					>
						<ProjectStar
							project={project}
							dimmed={related !== null && !related.has(project.type)}
							onOpen={onOpen}
							onActivate={activate}
						/>
					</li>
				))}
			</ul>
			<canvas
				ref={labelsRef}
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 z-10 h-full w-full"
			/>
		</div>
	);
}
