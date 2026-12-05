"use client";

import { CSSProperties, useRef, useState } from "react";
import ProjectAstro from "./ProjectAstro";
import TelescopeLens from "./TelescopeLens";
import projects, { Project } from "@/app/content/projects";
import { gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import softPin from "@/app/utils/softPin";
import { space } from "@/app/utils/space";

interface Props {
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

const positions = projects.map((_, i) => skyPosition(i, projects.length));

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
export default function ProjectObservatory({ onOpen }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	// Sem JS, tudo descoberto; as cenas começam do zero
	const [discovered, setDiscovered] = useState<boolean[]>(() => projects.map(() => true));

	useGSAP(
		() => {
			const root = rootRef.current;
			if (!root) return;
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

					if (desktop && lens && shade) {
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

						// Céu escuro: sobe enquanto a seção chega e volta no panorama
						let entry = 0;
						let exit = 0;
						const observe = () => (space.observe = entry * (1 - exit));
						ScrollTrigger.create({
							trigger: section,
							start: "top 85%",
							end: "top top",
							onUpdate: (self) => {
								entry = self.progress;
								observe();
							},
						});

						const arrivals: number[] = [];
						let panorama = 0;
						const scene = gsap.timeline({
							defaults: { ease: "power2.inOut" },
							onUpdate: () => {
								const t = scene.time();
								// Descoberto um pouco antes de a lente parar sobre ele
								reveal(arrivals.map((at) => t >= at - MOVE * 0.15));
								exit = gsap.utils.clamp(0, 1, t - panorama);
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

						// Abertura: a lente e a máscara surgem sobre o primeiro astro
						scene.fromTo([lens, shade], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power1.out" }, 0);
						arrivals.push(0.35);
						scene.to({}, { duration: HOLD }, 0.35);
						projects.slice(1).forEach((_, n) => {
							scene.to(view, { k: n + 1, duration: MOVE, onUpdate: place });
							arrivals.push(scene.duration());
							scene.to({}, { duration: HOLD });
						});
						// Panorama: a lente se afasta (cresce e some) e o céu clareia
						panorama = scene.duration();
						scene
							.to(lens, { scale: 1.8, autoAlpha: 0, duration: 1, ease: "power1.in" }, panorama)
							.to(shade, { autoAlpha: 0, duration: 1, ease: "power1.in" }, panorama)
							.to({}, { duration: 1.2 });
						place();
						reveal(projects.map(() => false));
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
