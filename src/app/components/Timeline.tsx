"use client";

import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import FontelloIcon from "./shared/FontelloIcon";
import { dateValue, formatPeriod, JourneyEntry } from "@/app/content/journey";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import softPin from "@/app/utils/softPin";
import { buildAxis } from "./timeline/axis";
import { bandPath, bandY } from "./timeline/band";
import { trajectoryPath, trajectoryPoint, trajectoryY } from "./timeline/trajectory";

interface Props {
	/** Itens em ordem de início (como vem de `content/journey`) */
	entries: JourneyEntry[];
	/** "Ver mais": abre o painel do item a partir do card */
	onOpen: (entry: JourneyEntry, origin: HTMLElement) => void;
}

/** Ano (inteiro) de uma data da jornada */
const yearOf = (date: string, edge: "start" | "end") => Math.floor(dateValue(date, edge));

/**
 * A trajetória é desenhada num viewBox fixo esticado sobre o trilho
 * (`preserveAspectRatio="none"`); o traço não estica (`non-scaling-stroke`).
 * Estações e sonda são posicionadas na mesma curva, em pixels do trilho.
 */
const VIEW = 1000;
const PATH = trajectoryPath(VIEW, VIEW);

/** O painel só existe quando há o que mostrar além do card */
export function hasDetails(entry: JourneyEntry) {
	return Boolean(entry.details?.length || entry.highlights?.length || entry.stack?.length || entry.links?.length);
}

function JourneyCard({ entry, onOpen }: { entry: JourneyEntry; onOpen: Props["onOpen"] }) {
	return (
		<article className="timeline-card">
			<p className="timeline-card__period">
				{formatPeriod(entry)}
				{!entry.end && <span className="timeline-card__now">atual</span>}
			</p>
			<h3 className="text-2xl font-bold text-cyan-500">{entry.title}</h3>
			<p className="text-lg font-bold mt-1">{entry.role}</p>
			{entry.place && <p className="text-base text-slate-300">{entry.place}</p>}
			<p className="text-base text-slate-300 mt-3">{entry.summary}</p>
			<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
				<p className="timeline-card__type">
					<FontelloIcon name={entry.kind === "academic" ? "icon-graduation-cap" : "icon-briefcase"} />
					{entry.kind === "academic" ? "Acadêmico" : "Profissional"}
				</p>
				{hasDetails(entry) && (
					<button
						type="button"
						aria-haspopup="dialog"
						className="timeline-card__more"
						onClick={(ev) => {
							const card = ev.currentTarget.closest<HTMLElement>(".timeline-card");
							if (card) onOpen(entry, card);
						}}
					>
						Ver mais<span className="sr-only">: {entry.title}</span>
						<svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
							<path d="M6 3.5 10.5 8 6 12.5" />
						</svg>
					</button>
				)}
			</div>
		</article>
	);
}

/**
 * Linha do tempo guiada pela rolagem, em dois modos:
 * - desktop (com movimento): o palco ancestral `data-timeline-stage` fica
 *   fixo e a rolagem percorre uma trajetória de missão (um arco,
 *   `timeline/trajectory.ts`) do primeiro ao último item: uma sonda vai na
 *   ponta do trecho percorrido, sempre no centro da tela, o relógio de missão
 *   no alto conta o ano e cada marco acende quando a sonda passa pela estação
 *   dele. Períodos longos (cursos, estágio) são faixas ao longo da curva; o
 *   eixo (`timeline/axis.ts`) vem dos dados, para qualquer quantidade de itens;
 * - celular: trilho vertical que acompanha o centro da tela;
 * - movimento reduzido: trilho vertical completo, todos os marcos acesos.
 * O modo exibido é decidido por CSS com as mesmas media queries.
 */
export default function Timeline({ entries, onOpen }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const axis = useMemo(() => buildAxis(entries), [entries]);
	const firstYear = entries.length ? yearOf(entries[0].start, "start") : 0;
	const lastYear = Math.max(firstYear, ...entries.map((e) => yearOf(e.end ?? e.start, e.end ? "end" : "start")));
	const [year, setYear] = useState(firstYear);
	const [bigYear, setBigYear] = useState(firstYear);
	// Tamanho do trilho (px): as faixas são desenhadas em pixels, para as
	// rampas e a distância da curva não esticarem com o trilho
	const [rail, setRail] = useState<{ w: number; h: number } | null>(null);
	const progress = useRef(0);
	const [hover, setHover] = useState<string | null>(null);
	const labelRef = useRef<HTMLParagraphElement>(null);
	const labelPos = useRef({ x: 0, y: 0 });

	useEffect(() => {
		const el = rootRef.current?.querySelector<HTMLElement>(".htl-rail");
		if (!el) return;
		const measure = () =>
			setRail(el.offsetWidth && el.offsetHeight ? { w: el.offsetWidth, h: el.offsetHeight } : null);
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const bands = useMemo(
		() =>
			rail
				? axis.items.flatMap(({ entry, band }) =>
						band
							? [
									{
										entry,
										band,
										d: bandPath(band, rail.w, rail.h),
										end: band.ongoing
											? null
											: { x: band.to * rail.w, y: bandY(band, band.to * rail.w, rail.w, rail.h) },
									},
								]
							: []
					)
				: [],
		[axis, rail]
	);
	const hoverBand = bands.find((b) => b.entry.slug === hover);

	/** Passar o mouse numa faixa: o rótulo do item segue o ponteiro sobre ela */
	const showBand = (slug: string, clientX: number) => {
		const el = rootRef.current?.querySelector<HTMLElement>(".htl-rail");
		const item = bands.find((b) => b.entry.slug === slug);
		if (!el || !item || !rail) return;
		const from = item.band.from * rail.w;
		const to = item.band.to * rail.w;
		const x = gsap.utils.clamp(from, to, clientX - el.getBoundingClientRect().left);
		labelPos.current = { x, y: bandY(item.band, x, rail.w, rail.h) };
		if (labelRef.current) {
			labelRef.current.style.left = `${labelPos.current.x}px`;
			labelRef.current.style.top = `${labelPos.current.y}px`;
		}
		if (hover !== slug) setHover(slug);
	};

	useGSAP(
		() => {
			const root = rootRef.current;
			if (!root) return;
			const vertical = root.querySelector<HTMLElement>(".timeline");
			const verticalItems = gsap.utils.toArray<HTMLElement>(".timeline [data-milestone]");
			const rail = root.querySelector<HTMLElement>(".htl-rail");
			const track = root.querySelector<HTMLElement>(".htl-track");
			const probe = root.querySelector<HTMLElement>(".htl-probe");
			const traveled = root.querySelector<SVGRectElement>(".htl-traveled-clip");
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

					if (desktop && rail && track && probe && traveled) {
						const stage = root.closest<HTMLElement>("[data-timeline-stage]");
						if (!stage) return;
						const railWidth = () => rail.offsetWidth;

						// Sonda na ponta do percorrido; os marcos já passados acendem
						const travel = (p: number) => {
							const tip = trajectoryPoint(p, rail.offsetWidth, rail.offsetHeight);
								progress.current = p;
								root.querySelector(".htl-bands-clip")?.setAttribute("width", (p * rail.offsetWidth).toFixed(1));
							gsap.set(probe, { x: tip.x, y: tip.y, rotation: tip.angle });
							traveled.setAttribute("width", (p * VIEW).toFixed(1));
							railItems.forEach((el) => {
								const at = Number(el.dataset.at);
								el.classList.toggle("is-active", p >= at - 0.001);
							});
						};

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
									setBigYear(gsap.utils.clamp(firstYear, lastYear, axis.yearAt(p)));
									travel(p);
								},
								// Recarregar no meio da cena: a sonda já nasce no lugar
								onRefresh: (self) => travel(self.progress),
							},
						}).to(track, { x: () => -railWidth() }, 0);
						travel(scene.scrollTrigger?.progress ?? 0);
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
										let current = firstYear;
										verticalItems.forEach((el, i) => {
											const passed = dotOffset(el) <= reached;
											el.classList.toggle("is-active", passed);
											if (passed) current = yearOf(entries[i].start, "start");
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
				{entries.map((entry) => (
					<li key={entry.slug} data-milestone className="timeline-item">
						<span aria-hidden="true" className="timeline-dot" />
						<JourneyCard entry={entry} onOpen={onOpen} />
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
				{/* Relógio de missão: na altura do título, acima do ponto mais alto da trajetória */}
				<div aria-hidden="true" className="htl-clock">
					<span className="htl-clock__label">Ano</span>
					<p key={bigYear} className="htl-year">
						{bigYear}
					</p>
				</div>
				<div className="htl-viewport">
					<div className="htl-track">
						<div className="htl-rail" style={{ "--rail-units": axis.units.toFixed(3) } as CSSProperties}>
							{/* Faixas dos períodos longos: desvios abaixo da curva (uma raia
							    por sobreposição no tempo), acesos junto com o percorrido */}
							{rail && (
								<svg
									aria-hidden="true"
									className="htl-bands"
									viewBox={`0 0 ${rail.w} ${rail.h}`}
								>
									<defs>
										<clipPath id="htl-bands-traveled">
											<rect className="htl-bands-clip" x="0" y={-rail.h} width={progress.current * rail.w} height={rail.h * 3} />
										</clipPath>
									</defs>
									{bands.map(({ entry, band, d, end }) => (
										<g
											key={entry.slug}
											className={`htl-band htl-band--${entry.kind}${hover === entry.slug ? " is-hover" : ""}`}
										>
											{band.ongoing && (
												// Em andamento: a faixa some aos poucos no fim do trilho
												<linearGradient
													id={`htl-band-fade-${entry.slug}`}
													gradientUnits="userSpaceOnUse"
													x1={Math.max(band.from, band.to - 0.06) * rail.w}
													x2={band.to * rail.w}
													y1="0"
													y2="0"
												>
													<stop offset="0" stopColor="currentColor" />
													<stop offset="1" stopColor="currentColor" stopOpacity="0" />
												</linearGradient>
											)}
											{(["dim", "lit"] as const).map((layer) => (
												<g
													key={layer}
													className={`htl-band__${layer}`}
													clipPath={layer === "lit" ? "url(#htl-bands-traveled)" : undefined}
												>
													<path d={d} stroke={band.ongoing ? `url(#htl-band-fade-${entry.slug})` : "currentColor"} />
													{/* Fim do período: o ponto onde a faixa volta à curva */}
													{end && <circle cx={end.x} cy={end.y} r="4.5" />}
												</g>
											))}
											{/* Área de passar o mouse, mais larga que o traço */}
											<path
												d={d}
												className="htl-band__hit"
												onPointerEnter={(ev) => showBand(entry.slug, ev.clientX)}
												onPointerMove={(ev) => showBand(entry.slug, ev.clientX)}
												onPointerLeave={() => setHover(null)}
											/>
										</g>
									))}
								</svg>
							)}
							{hoverBand && (
								<p
									ref={labelRef}
									aria-hidden="true"
									className={`htl-band-label htl-band-label--${hoverBand.entry.kind}`}
									style={{ left: labelPos.current.x, top: labelPos.current.y }}
								>
									<strong>{hoverBand.entry.title}</strong>
									<span>{formatPeriod(hoverBand.entry)}</span>
								</p>
							)}
							<svg
								aria-hidden="true"
								className="htl-path"
								viewBox={`0 0 ${VIEW} ${VIEW}`}
								preserveAspectRatio="none"
							>
								<defs>
									{/* O percorrido é uma barra de progresso: ciano → violeta */}
									<linearGradient id="htl-traveled" gradientUnits="userSpaceOnUse" x1="0" x2={VIEW} y1="0" y2="0">
										<stop offset="0" stopColor="#99f6ff" />
										<stop offset="1" stopColor="#8b5cf6" />
									</linearGradient>
									<clipPath id="htl-traveled-area">
										<rect className="htl-traveled-clip" x="0" y={-VIEW} width="0" height={VIEW * 3} />
									</clipPath>
								</defs>
								<path d={PATH} className="htl-path__planned" />
								<path d={PATH} className="htl-path__traveled" clipPath="url(#htl-traveled-area)" />
							</svg>
							{/* Sonda: núcleo luminoso com rastro curto, girada na direção do movimento */}
							<span aria-hidden="true" className="htl-probe">
								<span className="htl-probe__trail" />
								<span className="htl-probe__trail" />
								<span className="htl-probe__trail" />
								<span className="htl-probe__core" />
							</span>
							<ol className="htl-list">
								{axis.items.map(({ entry, u }) => (
									<li
										key={entry.slug}
										data-milestone
										data-at={u}
										className="htl-item"
										data-band-hover={hover === entry.slug || undefined}
										style={{ left: `${(u * 100).toFixed(3)}%`, top: `${(trajectoryY(u) * 100).toFixed(3)}%` }}
									>
										<span aria-hidden="true" className="htl-dot" />
										<JourneyCard entry={entry} onOpen={onOpen} />
									</li>
								))}
							</ol>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
