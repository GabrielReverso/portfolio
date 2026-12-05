"use client";

import { CSSProperties, useMemo, useRef, useState } from "react";
import ProjectAstro from "./ProjectAstro";
import TelescopeLens from "./TelescopeLens";
import type { Project } from "@/app/content/projects";
import { gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import softPin from "@/app/utils/softPin";
import { space } from "@/app/utils/space";

interface Props {
	/** Projetos em ordem (vêm de `content/projects`) */
	projects: Project[];
	onOpen: (project: Project, origin: HTMLElement) => void;
}

/** Tempo (na timeline da cena) da lente parada em cada astro e de cada viagem */
const HOLD = 0.9;
const MOVE = 1;

/**
 * Posição do astro `i` de `n` no céu do desktop, em % da área: espalhados
 * da esquerda para a direita, alternando alto e baixo (a lente percorre uma
 * onda). As alturas ficam longe do título, para a lente não alcançá-lo.
 */
function skyPosition(i: number, n: number) {
	return {
		x: n === 1 ? 50 : 10 + (80 * i) / (n - 1),
		y: i % 2 === 0 ? 33 : 66,
	};
}

/**
 * Observatório de Projetos. No desktop, ao chegar a seção o céu inteiro
 * escurece (`space.observe`); o palco ancestral `data-observatory-stage`
 * fica fixo e a rolagem leva uma lente de telescópio de astro em astro, na
 * ordem de `content/projects`. Cada astro só aparece quando a lente chega
 * (é "descoberto" e mostra a etiqueta de catálogo); fora da lente, o céu
 * fica escuro. No fim a lente se afasta, o céu clareia e fica o panorama,
 * com todos descobertos.
 * No celular, cada astro está numa mini-lente e é descoberto ao entrar na
 * tela. Com movimento reduzido (e sem JS), o catálogo aparece completo, com
 * a lente parada no primeiro astro e o céu sem máscara.
 */
export default function ProjectObservatory({ projects, onOpen }: Props) {
	const positions = useMemo(() => projects.map((_, i) => skyPosition(i, projects.length)), [projects]);
	const rootRef = useRef<HTMLDivElement>(null);
	// Sem JS, tudo descoberto; as cenas começam do zero
	const [discovered, setDiscovered] = useState<boolean[]>(() => projects.map(() => true));

	useGSAP(
		() => {
			const root = rootRef.current;
			if (!root) return;
			const lensBox = root.querySelector<HTMLElement>(".observatory-lens");
			const lens = root.querySelector<HTMLElement>(".observatory-lens .telescope-lens");
			const shade = root.querySelector<HTMLElement>(".observatory-shade");

			let current = "";
			const reveal = (flags: boolean[]) => {
				const key = flags.join();
				if (key === current) return;
				current = key;
				setDiscovered(flags);
			};

			const mm = gsap.matchMedia();
			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
					reduce: "(prefers-reduced-motion: reduce)",
				},
				(context) => {
					const { desktop, mobile } = context.conditions as { desktop: boolean; mobile: boolean };

					if (!desktop && !mobile) {
						reveal(projects.map(() => true));
						return;
					}

					if (desktop && lensBox && lens && shade) {
						const stage = root.closest<HTMLElement>("[data-observatory-stage]");
						const section = stage?.parentElement;
						if (!stage || !section) return;

						// A lente anda por um índice contínuo (0 → n−1) entre as posições
						// em %; convertido para pixels a cada quadro, vale em qualquer tamanho
						const view = { k: 0 };
						const place = () => {
							const i = Math.max(0, Math.min(Math.floor(view.k), positions.length - 2));
							const a = positions[i];
							const b = positions[i + 1] ?? a;
							const f = view.k - i;
							root.style.setProperty("--lens-x", `${((a.x + (b.x - a.x) * f) / 100) * root.offsetWidth}px`);
							root.style.setProperty("--lens-y", `${((a.y + (b.y - a.y) * f) / 100) * root.offsetHeight}px`);
						};

						// Céu escuro: sobe enquanto a seção chega e volta no panorama. A
						// lente e a máscara surgem no fim da chegada (o palco já cobre a
						// tela): quem chega pelo menu, no início da cena, já as encontra
						let entry = 0;
						let exit = 0;
						let lensIn = 0;
						let time = 0;
						const arrivals: number[] = [];
						// Descoberto um pouco antes de a lente parar sobre ele; o primeiro,
						// junto com a lente
						const sync = () =>
							reveal(arrivals.map((at, i) => (i === 0 ? lensIn > 0.3 || time > 0 : time >= at - MOVE * 0.15)));
						const observe = () => {
							space.observe = entry * (1 - exit);
							lensIn = gsap.utils.clamp(0, 1, (entry - 0.6) / 0.25);
							gsap.set(lensBox, { autoAlpha: lensIn });
							gsap.set(shade, { autoAlpha: lensIn * (1 - exit) });
							sync();
						};
						ScrollTrigger.create({
							trigger: section,
							start: "top 85%",
							end: "top top",
							onUpdate: (self) => {
								entry = self.progress;
								observe();
							},
						});

						let panorama = 0;
						const scene = gsap.timeline({
							defaults: { ease: "power2.inOut" },
							onUpdate: () => {
								time = scene.time();
								exit = gsap.utils.clamp(0, 1, time - panorama);
								observe();
							},
							scrollTrigger: {
								// Medida na <section>, que não se desloca (o palco recebe o softPin)
								trigger: section,
								pin: stage,
								start: "top top",
								end: `+=${30 * projects.length + 10}%`,
								scrub: 1,
								onRefresh: place,
							},
						});

						// O primeiro astro já está na lente quando a cena começa
						arrivals.push(0);
						scene.to({}, { duration: HOLD });
						projects.slice(1).forEach((_, n) => {
							scene.to(view, { k: n + 1, duration: MOVE, onUpdate: place });
							arrivals.push(scene.duration());
							scene.to({}, { duration: HOLD });
						});
						// Panorama: a lente se afasta (cresce e some) e o céu clareia (a
						// máscara acompanha `exit`, em observe)
						panorama = scene.duration();
						scene
							.to(lens, { scale: 1.8, autoAlpha: 0, duration: 1, ease: "power1.in" }, panorama)
							.to({}, { duration: 1.2 });
						place();
						observe();
						if (scene.scrollTrigger) softPin(scene.scrollTrigger, stage);

						// Teclado: focar um astro ainda não descoberto leva ao panorama
						const onFocusIn = (ev: FocusEvent) => {
							const astro = (ev.target as HTMLElement).closest("[data-astro]");
							const st = scene.scrollTrigger;
							if (!astro || !st || scene.progress() > 0.95) return;
							if (astro.matches(":focus-visible") && !astro.classList.contains("is-discovered")) {
								const smoother = ScrollSmoother.get();
								if (smoother) smoother.scrollTo(st.end, true);
								else window.scrollTo(0, st.end);
							}
						};
						root.addEventListener("focusin", onFocusIn);
						return () => {
							root.removeEventListener("focusin", onFocusIn);
							root.style.removeProperty("--lens-x");
							root.style.removeProperty("--lens-y");
							// Aplicados nos callbacks, fora do registro do matchMedia
							gsap.set([lensBox, shade], { clearProps: "opacity,visibility" });
							space.observe = 0;
						};
					}

					// Celular: cada astro é descoberto ao entrar na tela
					const flags = projects.map(() => false);
					reveal([...flags]);
					projects.forEach((p, i) => {
						ScrollTrigger.create({
							trigger: root.querySelector(`[data-slot="${p.slug}"]`),
							start: "top 75%",
							once: true,
							onEnter: () => {
								flags[i] = true;
								reveal([...flags]);
							},
						});
					});
				}
			);

			return () => mm.revert();
		},
		{ scope: rootRef }
	);

	return (
		<div className="flex flex-1 flex-col">
			<div
				ref={rootRef}
				className="observatory-area relative isolate w-full"
				style={{ "--lens-x": `${positions[0].x}%`, "--lens-y": `${positions[0].y}%` } as CSSProperties}
			>
				<ul className="observatory-list relative">
					{projects.map((project, i) => (
						<li
							key={project.slug}
							data-slot={project.slug}
							className="observatory-slot"
							style={{ "--astro-x": `${positions[i].x}%`, "--astro-y": `${positions[i].y}%` } as CSSProperties}
						>
							<TelescopeLens className="astro-minilens" />
							<ProjectAstro project={project} discovered={discovered[i]} onOpen={onOpen} />
						</li>
					))}
				</ul>
				{/* Tela inteira fora da lente: escurece, só com a cena rodando */}
				<div aria-hidden="true" className="observatory-shade" />
				<div className="observatory-lens">
					<TelescopeLens hud />
				</div>
			</div>
		</div>
	);
}
