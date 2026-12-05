"use client";

import { useRef, useState } from "react";
import FontelloIcon from "./shared/FontelloIcon";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import softPin from "@/app/utils/softPin";

export interface Milestone {
	type: "academic" | "job";
	title: string;
	description: string;
	start: number;
	end: number;
	local?: string;
}

interface Props {
	milestones: Milestone[];
}

/** Ano no início e no fim do trilho horizontal (margem de meio ano) */
const RAIL_FROM = 2017.5;
const RAIL_TO = 2025.5;

function MilestoneCard({ m }: { m: Milestone }) {
	return (
		<article className="timeline-card">
			<p className="timeline-card__period">
				<time>{m.start}</time>
				{m.end !== m.start && (
					<>
						{" – "}
						<time>{m.end}</time>
					</>
				)}
			</p>
			<h3 className="text-2xl font-bold text-cyan-600">{m.title}</h3>
			<p className="text-lg font-bold mt-1">{m.description}</p>
			{m.local && <p className="text-base text-slate-300 mt-2">{m.local}</p>}
			<p className="timeline-card__type">
				<FontelloIcon
					name={m.type === "academic" ? "icon-graduation-cap" : "icon-briefcase"}
				/>
				{m.type === "academic" ? "Acadêmico" : "Profissional"}
			</p>
		</article>
	);
}

/**
 * Linha do tempo guiada pela rolagem, em dois modos:
 * - desktop (com movimento): o palco ancestral `data-timeline-stage` fica
 *   fixo e a rolagem percorre um trilho horizontal de 2018 a 2025; um
 *   contador de ano grande avança, a linha cresce e cada marco acende e
 *   sobe quando o centro da tela passa por ele;
 * - celular: trilho vertical que acompanha o centro da tela;
 * - movimento reduzido: trilho vertical completo, todos os marcos acesos.
 * O modo exibido é decidido por CSS com as mesmas media queries.
 */
export default function Timeline({ milestones }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const [year, setYear] = useState(milestones[0]?.start ?? 0);
	const [bigYear, setBigYear] = useState(milestones[0]?.start ?? 0);

	useGSAP(
		() => {
			const root = rootRef.current;
			if (!root) return;
			const vertical = root.querySelector<HTMLElement>(".timeline");
			const verticalItems = gsap.utils.toArray<HTMLElement>(".timeline [data-milestone]");
			const rail = root.querySelector<HTMLElement>(".htl-rail");
			const track = root.querySelector<HTMLElement>(".htl-track");
			const railItems = gsap.utils.toArray<HTMLElement>(".htl [data-milestone]");

			const mm = gsap.matchMedia();
			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
					reduce: "(prefers-reduced-motion: reduce)",
				},
				(context) => {
					const { desktop, mobile, reduce } = context.conditions as {
						desktop: boolean;
						mobile: boolean;
						reduce: boolean;
					};

					if (reduce) {
						gsap.set(".timeline-progress", { scaleY: 1 });
						verticalItems.forEach((el) => el.classList.add("is-active"));
						return;
					}

					if (desktop && rail && track) {
						const stage = root.closest<HTMLElement>("[data-timeline-stage]");
						if (!stage) return;
						const railWidth = () => rail.offsetWidth;

						const scene = gsap.timeline({
							defaults: { ease: "none" },
							scrollTrigger: {
								// Medida na <section>, que não se desloca (o palco recebe o softPin)
								trigger: stage.parentElement ?? stage,
								pin: stage,
								start: "top top",
								end: () => `+=${railWidth() * 1.1}`,
								scrub: 1,
								invalidateOnRefresh: true,
								onUpdate: (self) => {
									const p = self.progress;
									const current = gsap.utils.clamp(
										milestones[0].start,
										RAIL_TO - 0.5,
										// floor: o ano vira junto com o marco que acende
										Math.floor(RAIL_FROM + p * (RAIL_TO - RAIL_FROM))
									);
									setBigYear(current);
									railItems.forEach((el) => {
										const at = Number(el.dataset.at);
										el.classList.toggle("is-active", p >= at - 0.001);
									});
								},
							},
						})
							.to(track, { x: () => -railWidth() }, 0)
							.fromTo(".htl-progress", { scaleX: 0 }, { scaleX: 1 }, 0);
						if (scene.scrollTrigger) softPin(scene.scrollTrigger, stage);
						return;
					}

					if (mobile && vertical) {
						const dotOffset = (el: HTMLElement) => {
							const dot = el.querySelector<HTMLElement>(".timeline-dot");
							return dot ? dot.offsetTop + el.offsetTop : el.offsetTop;
						};
						gsap.fromTo(
							".timeline-progress",
							{ scaleY: 0 },
							{
								scaleY: 1,
								ease: "none",
								scrollTrigger: {
									trigger: vertical,
									start: "top center",
									end: "bottom center",
									scrub: true,
									onUpdate: (self) => {
										const reached = self.progress * vertical.offsetHeight;
										let current = milestones[0].start;
										verticalItems.forEach((el, i) => {
											const passed = dotOffset(el) <= reached;
											el.classList.toggle("is-active", passed);
											if (passed) current = milestones[i].start;
										});
										setYear(current);
									},
								},
							}
						);
						gsap.fromTo(
							".timeline-tip",
							{ y: 0 },
							{
								y: () => vertical.offsetHeight,
								ease: "none",
								scrollTrigger: {
									trigger: vertical,
									start: "top center",
									end: "bottom center",
									scrub: true,
									invalidateOnRefresh: true,
								},
							}
						);
						verticalItems.forEach((el) => {
							const card = el.querySelector<HTMLElement>(".timeline-card");
							if (!card) return;
							gsap.from(card, {
								x: 60,
								autoAlpha: 0,
								duration: 1,
								ease: "expo.out",
								scrollTrigger: { trigger: el, start: "top 80%", once: true },
							});
						});
						ScrollTrigger.refresh();
					}
				}
			);

			return () => mm.revert();
		},
		{ scope: rootRef }
	);

	return (
		<div ref={rootRef} className="timeline-root">
			{/* Celular e movimento reduzido: trilho vertical */}
			<ol className="timeline relative mt-16">
				<span aria-hidden="true" className="timeline-rail" />
				<span aria-hidden="true" className="timeline-progress" />
				<span aria-hidden="true" className="timeline-tip">
					<span className="timeline-tip__year">{year}</span>
				</span>
				{milestones.map((m) => (
					<li key={m.title} data-milestone className="timeline-item">
						<span aria-hidden="true" className="timeline-dot" />
						<MilestoneCard m={m} />
					</li>
				))}
			</ol>

			{/* Desktop com movimento: trilho horizontal percorrido pela rolagem */}
			<div className="htl">
				{/* Contorno do ano: borda externa (dilatação − forma) + preenchimento tênue */}
				<svg aria-hidden="true" className="absolute size-0">
					<filter id="htl-year-outline" colorInterpolationFilters="sRGB">
						<feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="grown" />
						<feComposite in="grown" in2="SourceAlpha" operator="out" result="edge" />
						<feFlood floodColor="#99f6ff" floodOpacity="0.35" />
						<feComposite in2="edge" operator="in" result="line" />
						<feFlood floodColor="#99f6ff" floodOpacity="0.05" />
						<feComposite in2="SourceAlpha" operator="in" result="fill" />
						<feMerge>
							<feMergeNode in="fill" />
							<feMergeNode in="line" />
						</feMerge>
					</filter>
				</svg>
				<p key={bigYear} aria-hidden="true" className="htl-year">
					{bigYear}
				</p>
				<div className="htl-viewport">
					<div className="htl-track">
						<div className="htl-rail">
							<span aria-hidden="true" className="htl-rail-line" />
							<span aria-hidden="true" className="htl-progress" />
							<ol className="htl-list">
								{milestones.map((m, i) => {
									const at = (m.start - RAIL_FROM) / (RAIL_TO - RAIL_FROM);
									return (
										<li
											key={m.title}
											data-milestone
											data-at={at}
											className={`htl-item ${i % 2 === 0 ? "htl-item--above" : "htl-item--below"}`}
											style={{ left: `${at * 100}%` }}
										>
											<span aria-hidden="true" className="htl-dot" />
											<MilestoneCard m={m} />
										</li>
									);
								})}
							</ol>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
