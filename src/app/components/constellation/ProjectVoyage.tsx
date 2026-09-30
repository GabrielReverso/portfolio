"use client";

import { useMemo, useRef, useState } from "react";
import ProjectStar from "./ProjectStar";
import projects, { connections, Project, ProjectType } from "./project-array";
import ExternalLink from "../shared/ExternalLink";
import FontelloIcon from "../shared/FontelloIcon";
import { gsap, ScrollSmoother, useGSAP } from "@/app/utils/gsap";
import { space } from "@/app/utils/space";

interface Props {
	onOpen: (project: Project, origin: HTMLElement) => void;
}

/**
 * Viagem pela constelação de projetos. O ancestral marcado com
 * `data-voyage-stage` é fixado (pin) no desktop, e a
 * rolagem vertical move a "câmera" na horizontal de estrela em estrela:
 * cada projeto entra em foco ao cruzar o centro (escala, halo, mascote) e
 * uma linha de constelação se desenha entre eles. No celular, vira uma
 * trilha vertical com zoom ao cruzar o centro. Com movimento reduzido, a
 * trilha fica estática e completa.
 */
export default function ProjectVoyage({ onOpen }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);
	const svgRef = useRef<SVGSVGElement>(null);
	const pathRef = useRef<SVGPathElement>(null);
	const [active, setActive] = useState<ProjectType | null>(null);

	const related = useMemo(() => {
		if (!active) return null;
		const set = new Set<ProjectType>([active]);
		connections.forEach((c) => {
			if (c.from === active) set.add(c.to);
			if (c.to === active) set.add(c.from);
		});
		return set;
	}, [active]);

	useGSAP(
		() => {
			const root = rootRef.current;
			const track = trackRef.current;
			const svg = svgRef.current;
			const path = pathRef.current;
			// Elemento fixado durante a viagem: o palco da seção que contém a
			// viagem (buscado no DOM; a ref do pai ainda não existe neste efeito)
			const pin = root?.closest<HTMLElement>("[data-voyage-stage]");
			if (!root || !track || !svg || !path || !pin) return;

			const slots = gsap.utils.toArray<HTMLElement>("[data-slot]");

			/** Traça a linha de constelação pelo centro de cada estrela */
			const buildLine = () => {
				const base = track.getBoundingClientRect();
				const points = slots.map((slot) => {
					const r = slot.getBoundingClientRect();
					return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
				});
				svg.setAttribute("width", String(track.scrollWidth));
				svg.setAttribute("height", String(track.scrollHeight));
				const d = points
					.map((p, i) => {
						if (i === 0) return `M ${p.x} ${p.y}`;
						const prev = points[i - 1];
						const cx = (prev.x + p.x) / 2;
						return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
					})
					.join(" ");
				path.setAttribute("d", d);
				return path.getTotalLength();
			};

			const mm = gsap.matchMedia();
			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
				},
				(context) => {
					const { desktop, mobile } = context.conditions as {
						desktop: boolean;
						mobile: boolean;
					};

					if (!desktop && !mobile) {
						buildLine();
						return;
					}

					if (desktop) {
						root.classList.add("voyage--horizontal");
						const distance = () => track.scrollWidth - window.innerWidth;

						const travel = gsap.timeline({
							defaults: { ease: "none" },
							scrollTrigger: {
								trigger: pin,
								start: "top top",
								end: () => `+=${distance()}`,
								pin: true,
								scrub: 1,
								invalidateOnRefresh: true,
								onRefresh: () => {
									const len = buildLine();
									gsap.set(path, { strokeDasharray: len });
								},
								onToggle: (self) =>
									gsap.to(space, { warp: self.isActive ? 0.12 : 0, duration: 0.8, overwrite: "auto" }),
							},
						});
						const len = buildLine();
						gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
						travel
							.to(track, { x: () => -distance() }, 0)
							.to(path, { strokeDashoffset: 0 }, 0);

						// Cada estrela entra em foco ao cruzar o centro da tela
						slots.forEach((slot) => {
							const star = slot.querySelector<HTMLElement>("[data-star]");
							if (!star) return;
							gsap.timeline({
								scrollTrigger: {
									trigger: slot,
									containerAnimation: travel,
									start: "left right",
									end: "right left",
									scrub: true,
									onUpdate: (self) =>
										star.classList.toggle(
											"is-focused",
											self.progress > 0.36 && self.progress < 0.64
										),
								},
							})
								.fromTo(
									star,
									{ scale: 0.78, autoAlpha: 0.4 },
									{ scale: 1.06, autoAlpha: 1, ease: "power1.out", duration: 1 }
								)
								.to(star, { scale: 0.78, autoAlpha: 0.4, ease: "power1.in", duration: 1 });
						});

						// Teclado: focar uma estrela fora da tela rola a página até o
						// ponto da viagem em que ela fica centralizada
						const onFocusIn = (ev: FocusEvent) => {
							const target = (ev.target as HTMLElement).closest<HTMLElement>(
								"[data-slot], .voyage-end"
							);
							const st = travel.scrollTrigger;
							if (!target || !st) return;
							const base = track.getBoundingClientRect();
							const r = target.getBoundingClientRect();
							const center = r.left - base.left + r.width / 2 - window.innerWidth / 2;
							const progress = gsap.utils.clamp(0, 1, center / distance());
							const y = st.start + progress * (st.end - st.start);
							const smoother = ScrollSmoother.get();
							if (smoother) smoother.scrollTo(y, false);
							else window.scrollTo(0, y);
						};
						root.addEventListener("focusin", onFocusIn);

						return () => {
							root.removeEventListener("focusin", onFocusIn);
							root.classList.remove("voyage--horizontal");
						};
					}

					// Celular: trilha vertical, cada estrela ganha zoom ao chegar
					const len = buildLine();
					gsap.fromTo(
						path,
						{ strokeDasharray: len, strokeDashoffset: len },
						{
							strokeDashoffset: 0,
							ease: "none",
							scrollTrigger: {
								trigger: track,
								start: "top 75%",
								end: "bottom 60%",
								scrub: true,
							},
						}
					);
					slots.forEach((slot) => {
						const star = slot.querySelector<HTMLElement>("[data-star]");
						if (!star) return;
						gsap.fromTo(
							star,
							{ scale: 0.85, autoAlpha: 0.45 },
							{
								scale: 1,
								autoAlpha: 1,
								ease: "none",
								scrollTrigger: {
									trigger: slot,
									start: "top 92%",
									end: "center 55%",
									scrub: true,
									onUpdate: (self) =>
										star.classList.toggle("is-focused", self.progress > 0.9),
								},
							}
						);
					});
				}
			);

			return () => mm.revert();
		},
		{ scope: rootRef }
	);

	return (
		<div ref={rootRef} className="voyage relative w-full">
			<div ref={trackRef} className="voyage-track relative">
				<svg ref={svgRef} aria-hidden="true" className="voyage-line pointer-events-none absolute left-0 top-0 overflow-visible">
					<path ref={pathRef} fill="none" stroke="rgba(153, 246, 255, 0.45)" strokeWidth="1.5" />
				</svg>
				<ul className="voyage-list relative">
					{projects.map((project, i) => (
						<li
							key={project.type}
							data-slot
							className={`voyage-slot ${i % 2 === 0 ? "voyage-slot--up" : "voyage-slot--down"}`}
						>
							<ProjectStar
								project={project}
								dimmed={related !== null && !related.has(project.type)}
								onOpen={onOpen}
								onActivate={setActive}
							/>
						</li>
					))}
				</ul>
				<div className="voyage-end">
					<ExternalLink
						href="https://github.com/GabrielReverso"
						className="flex items-center justify-center gap-1 h-16 w-full md:w-80 rounded-xl text-xl font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
					>
						<FontelloIcon name={"icon-github-circled"} classStyling="text-2xl" />
						Todos no GitHub
					</ExternalLink>
				</div>
			</div>
		</div>
	);
}
