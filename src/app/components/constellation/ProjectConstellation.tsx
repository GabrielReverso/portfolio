"use client";

import { CSSProperties, useMemo, useRef, useState } from "react";
import ProjectStar from "./ProjectStar";
import projects, { connections, Project, ProjectType } from "./project-array";
import { gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import softPin from "@/app/utils/softPin";

interface Props {
	onOpen: (project: Project, origin: HTMLElement) => void;
}

interface Edge {
	from: ProjectType;
	to: ProjectType;
	reason: string;
	/** 0 → 1: quanto da linha já foi desenhado */
	progress: number;
}

type Center = { x: number; y: number; hw: number; hh: number };

const DESKTOP = "(min-width: 1024px)";

/**
 * Constelação de projetos montada pela rolagem. No desktop, o palco
 * ancestral `data-constellation-stage` fica fixo e cada estrela surge na sua
 * posição, uma a uma; cada ligação real (`connections`) se desenha quando as
 * duas pontas já apareceram; no fim, o panorama completo fica parado. O
 * hover/foco acende as ligações da estrela e mostra o que elas têm em comum.
 * No celular, trilha vertical com as estrelas surgindo ao entrar na tela.
 * Com movimento reduzido, a constelação aparece completa e estática.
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
			const labelsCanvas = labelsRef.current;
			const ctx = canvas?.getContext("2d");
			const labelCtx = labelsCanvas?.getContext("2d");
			if (!root || !canvas || !labelsCanvas || !ctx || !labelCtx) return;

			const monoFamily =
				getComputedStyle(root).getPropertyValue("--font-geist-mono").trim() ||
				"monospace";
			const desktopQuery = window.matchMedia(DESKTOP);
			const centers = new Map<ProjectType, Center>();
			let width = 0;
			let height = 0;
			let edges: Edge[] = [];

			const buildEdges = (full: boolean): Edge[] =>
				(desktopQuery.matches
					? connections
					: // Celular: trilha ligando as estrelas na ordem de leitura
					  projects.slice(1).map((p, i) => ({
							from: projects[i].type,
							to: p.type,
							reason: "",
					  }))
				).map((c) => ({ ...c, progress: full ? 1 : 0 }));

			const measure = () => {
				const rect = root.getBoundingClientRect();
				width = rect.width;
				height = rect.height;
				const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
				[canvas, labelsCanvas].forEach((c) => {
					c.width = Math.round(width * dpr);
					c.height = Math.round(height * dpr);
				});
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				labelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
				// Mede o slot (li), que não recebe as transformações da cena
				root.querySelectorAll<HTMLElement>("[data-slot]").forEach((slot) => {
					const star = slot.querySelector<HTMLElement>("[data-star]");
					const r = slot.getBoundingClientRect();
					centers.set(slot.dataset.slot as ProjectType, {
						x: r.left - rect.left + r.width / 2,
						y: r.top - rect.top + r.height / 2,
						hw: (star?.offsetWidth ?? r.width) / 2,
						hh: (star?.offsetHeight ?? r.height) / 2,
					});
				});
			};

			const draw = () => {
				ctx.clearRect(0, 0, width, height);
				labelCtx.clearRect(0, 0, width, height);
				const current = activeRef.current;

				edges.forEach((edge) => {
					const a = centers.get(edge.from);
					const b = centers.get(edge.to);
					if (!a || !b || edge.progress <= 0) return;
					const lit = current !== null && (edge.from === current || edge.to === current);
					ctx.strokeStyle = lit
						? "rgba(153, 246, 255, 0.95)"
						: current
						? "rgba(153, 246, 255, 0.12)"
						: "rgba(153, 246, 255, 0.45)";
					ctx.lineWidth = lit ? 2 : 1.25;
					ctx.beginPath();
					ctx.moveTo(a.x, a.y);
					ctx.lineTo(a.x + (b.x - a.x) * edge.progress, a.y + (b.y - a.y) * edge.progress);
					ctx.stroke();

					// Rótulo com o que os dois projetos compartilham
					if (lit && edge.reason && edge.progress === 1) {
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

			// Desenho sob demanda: só quando algo muda
			let frame = 0;
			const requestDraw = () => {
				if (frame) return;
				frame = requestAnimationFrame(() => {
					frame = 0;
					draw();
				});
			};
			redrawRef.current = requestDraw;

			const resizeObserver = new ResizeObserver(() => {
				measure();
				draw();
			});
			resizeObserver.observe(root);

			const mm = gsap.matchMedia();
			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
					reduce: "(prefers-reduced-motion: reduce)",
				},
				(context) => {
					const { desktop, mobile } = context.conditions as {
						desktop: boolean;
						mobile: boolean;
					};
					const stars = projects.map(
						(p) => root.querySelector<HTMLElement>(`[data-star="${p.type}"]`)!
					);

					if (!desktop && !mobile) {
						edges = buildEdges(true);
						measure();
						draw();
						return;
					}

					edges = buildEdges(false);
					measure();
					draw();
					const order = new Map(projects.map((p, i) => [p.type, i]));
					/** Índice da estrela que completa a ligação (a segunda a surgir) */
					const edgeReadyAt = (e: Edge) =>
						Math.max(order.get(e.from) ?? 0, order.get(e.to) ?? 0);

					// Enquanto a estrela não surgiu, não recebe cliques
					const hide = (el: HTMLElement) => gsap.set(el, { pointerEvents: "none" });
					const show = (el: HTMLElement) => gsap.set(el, { pointerEvents: "auto" });

					if (desktop) {
						const stage = root.closest<HTMLElement>("[data-constellation-stage]");
						if (!stage) return;
						stars.forEach(hide);

						const STEP = 1.2;
						const scene = gsap.timeline({
							// A estrela recebe cliques a partir da metade da sua entrada
							onUpdate: () =>
								stars.forEach((star, i) =>
									scene.time() >= i * STEP + 0.5 ? show(star) : hide(star)
								),
							scrollTrigger: {
								// Medida na <section>, que não se desloca (o palco recebe o softPin)
								trigger: stage.parentElement ?? stage,
								pin: stage,
								start: "top top",
								end: "+=160%",
								scrub: 1,
								onRefresh: () => {
									measure();
									draw();
								},
							},
						});

						stars.forEach((star, i) => {
							scene.fromTo(
								star,
								{ opacity: 0, scale: 0.6, filter: "blur(10px)" },
								{
									opacity: 1,
									scale: 1,
									filter: "blur(0px)",
									ease: "power2.out",
									duration: 1,
								},
								i * STEP
							);
							edges
								.filter((e) => edgeReadyAt(e) === i)
								.forEach((edge, k) => {
									scene.to(
										edge,
										{ progress: 1, duration: 0.8, ease: "power1.inOut", onUpdate: requestDraw },
										i * STEP + 0.6 + k * 0.15
									);
								});
						});
						// Panorama completo parado no fim da cena
						scene.to({}, { duration: 1.6 });
						if (scene.scrollTrigger) softPin(scene.scrollTrigger, stage);

						// Teclado: focar uma estrela ainda oculta leva ao fim da cena
						const onFocusIn = (ev: FocusEvent) => {
							const star = (ev.target as HTMLElement).closest("[data-star]");
							const st = scene.scrollTrigger;
							if (!star || !st || scene.progress() > 0.95) return;
							if (star.matches(":focus-visible")) {
								const smoother = ScrollSmoother.get();
								if (smoother) smoother.scrollTo(st.end, true);
								else window.scrollTo(0, st.end);
							}
						};
						root.addEventListener("focusin", onFocusIn);
						return () => root.removeEventListener("focusin", onFocusIn);
					}

					// Celular: cada estrela surge ao entrar na tela; a trilha liga as
					// estrelas que já apareceram
					stars.forEach(hide);
					const revealed = new Set<number>();
					stars.forEach((star, i) => {
						gsap.fromTo(
							star,
							{ opacity: 0, scale: 0.85, y: 40 },
							{
								opacity: 1,
								scale: 1,
								y: 0,
								duration: 0.8,
								ease: "expo.out",
								scrollTrigger: {
									trigger: star,
									start: "top 88%",
									once: true,
									onEnter: () => {
										show(star);
										revealed.add(i);
										edges.forEach((edge) => {
											const a = order.get(edge.from) ?? 0;
											const b = order.get(edge.to) ?? 0;
											if (edge.progress === 0 && revealed.has(a) && revealed.has(b)) {
												gsap.to(edge, { progress: 1, duration: 0.7, onUpdate: requestDraw });
											}
										});
									},
								},
							}
						);
					});
					ScrollTrigger.refresh();
				}
			);

			const onBreakpoint = () => {
				measure();
				draw();
			};
			desktopQuery.addEventListener("change", onBreakpoint);

			return () => {
				cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				desktopQuery.removeEventListener("change", onBreakpoint);
				mm.revert();
			};
		},
		{ scope: rootRef }
	);

	return (
		<div className="flex flex-col flex-1">
			<div ref={rootRef} className="constellation-area relative isolate w-full">
				<canvas
					ref={canvasRef}
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 h-full w-full"
				/>
				<ul className="constellation-list relative">
					{projects.map((project, i) => (
						<li
							key={project.type}
							data-slot={project.type}
							className={`constellation-slot ${i % 2 === 0 ? "self-start" : "self-end"}`}
							style={
								{
									"--star-x": `${project.position.x}%`,
									"--star-y": `${project.position.y}%`,
								} as CSSProperties
							}
						>
							<ProjectStar
								project={project}
								compact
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
		</div>
	);
}
