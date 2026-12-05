import { useRef } from "react";
import ServicePlanet, { createPlanetRotator, PlanetView, stationView } from "../components/planet/ServicePlanet";
import ServiceGlyph from "../components/planet/ServiceGlyph";
import type { Service } from "../components/planet/services";
import { SWAP_POINT } from "../components/system/orbits";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, ScrollTrigger, useGSAP } from "../utils/gsap";
import softPin from "../utils/softPin";

interface Props {
	services: Service[];
}

export default function Services({ services }: Props) {
	const servicesRef = useHeaderAnchor("services");
	const stageRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena do planeta. Desktop: o palco fica fixo e a rolagem gira o planeta,
	 * parada a parada; a cada estação que chega ao centro, o painel do serviço
	 * e a estação correspondente acendem juntos (os painéis se empilham só
	 * durante a cena, via classe `is-orbiting`). Celular: lista normal, com o
	 * planeta girando enquanto a seção passa. Sem movimento: lista estática.
	 * A vista é animada (`globe`: longitude central e inclinação, em graus);
	 * a cada quadro o `createPlanetRotator` reprojeta a superfície e o anel.
	 * A longitude só cresce entre paradas, para o planeta girar sempre no
	 * mesmo sentido.
	 */
	useGSAP(
		() => {
			const stage = stageRef.current;
			if (!stage) return;
			const mm = gsap.matchMedia();
			const last = services.length - 1;
			// Medidas na <section>, que não se desloca (o palco recebe o softPin)
			const section = stage.parentElement ?? stage;
			const svg = stage.querySelector(".services-planet svg");
			if (!svg) return;
			const rotate = createPlanetRotator(svg);
			// Vista de cada parada, com a longitude "desenrolada" (sempre crescente)
			const views: PlanetView[] = [];
			services.forEach((s, i) => {
				const v = stationView(s);
				while (i > 0 && v.rot <= views[i - 1].rot) v.rot += 360;
				views.push(v);
			});
			const globe: PlanetView = { ...views[0] };
			const spin = { onUpdate: () => rotate(globe) };

			mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
				stage.classList.add("is-orbiting");
				const panels = gsap.utils.toArray<HTMLElement>(".service-panel");
				const ticks = gsap.utils.toArray<HTMLElement>(".service-tick");
				const beacons = gsap.utils.toArray<SVGGElement>(".planet-beacon");
				gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
				gsap.set(beacons.slice(1), { autoAlpha: 0 });

				// O planeta chega parado na tela, no lugar onde o mergulho do "Sobre
				// mim" deixou o planeta "home": o svg desce na mesma medida em que a
				// seção sobe (contra-rolagem). A troca é instantânea e num ponto só
				// (SWAP_POINT), o mesmo em que o "home" some (AboutMe): sem nenhum
				// trecho com os dois visíveis. Com crossfade, duas camadas a 50%
				// somam só ~75% (o planeta "apagava"); com os dois inteiros ao mesmo
				// tempo, os halos translúcidos se somam (a borda "piscava" de luz).
				const planetBox = stage.querySelector<HTMLElement>(".services-planet");
				gsap.fromTo(
					".services-planet svg",
					{ y: () => -window.innerHeight },
					{
						y: 0,
						ease: "none",
						scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
					}
				);
				if (planetBox) {
					gsap.set(planetBox, { autoAlpha: 0 });
					ScrollTrigger.create({
						trigger: section,
						start: SWAP_POINT,
						onEnter: () => gsap.set(planetBox, { autoAlpha: 1 }),
						onLeaveBack: () => gsap.set(planetBox, { autoAlpha: 0 }),
					});
				}

				// Chegada, enquanto a seção sobe: título e primeiro serviço. Termina
				// com a seção a ~40% da tela (o texto acaba de entrar por baixo),
				// para o planeta não ficar sozinho esperando o título.
				gsap.timeline({
					defaults: { ease: "power2.out" },
					scrollTrigger: { trigger: section, start: "top 80%", end: "top 40%", scrub: 1 },
				})
					.from(".services-heading > *", { y: 40, opacity: 0, stagger: 0.08, duration: 0.4 }, 0)
					// A chegada anima o conteúdo do primeiro painel e o grupo das
					// estações, nunca o próprio painel/estação: esses são da cena fixa.
					// Duas tweens em scrub no mesmo elemento disputam o valor quando a
					// rolagem vai e volta rápido, e o painel 01 ficava preso na tela.
					.from(panels[0].children, { y: 40, autoAlpha: 0, stagger: 0.04, duration: 0.4 }, 0.2)
					.from(".planet-beacons", { autoAlpha: 0, duration: 0.4 }, 0.2);

				const tl = gsap.timeline({
					defaults: { ease: "power2.inOut" },
					scrollTrigger: {
						trigger: section,
						pin: stage,
						start: "top top",
						end: `+=${services.length * 80}%`,
						scrub: 1,
					},
				});
				// O planeta fica fora do softPin: ele já chega parado na tela
				if (tl.scrollTrigger) softPin(tl.scrollTrigger, stage, undefined, planetBox ? [planetBox] : []);

				// Pausa curta na primeira parada antes de girar
				tl.to({}, { duration: 0.4 });

				for (let i = 1; i <= last; i++) {
					tl.to(globe, { ...views[i], duration: 1, ...spin })
						.to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.35 }, "<")
						.to(beacons[i - 1], { autoAlpha: 0, duration: 0.3 }, "<")
						.to(panels[i], { autoAlpha: 1, y: 0, duration: 0.45 }, "<0.5")
						.to(beacons[i], { autoAlpha: 1, duration: 0.4 }, "<")
						.to(ticks[i], { scaleX: 1, duration: 0.5 }, "<-0.3")
						// Pausa em cada parada: o serviço fica legível e parado
						.to({}, { duration: 0.5 });
				}

				return () => {
					stage.classList.remove("is-orbiting");
					Object.assign(globe, views[0]);
					rotate(views[0]);
				};
			});

			mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
				const travel = gsap.timeline({
					defaults: { ease: "none", duration: 1, ...spin },
					scrollTrigger: { trigger: stage, start: "top 60%", end: "bottom 60%", scrub: 1 },
				});
				views.slice(1).forEach((v) => travel.to(globe, { ...v }));
				gsap.from(".service-panel", {
					y: 40,
					autoAlpha: 0,
					stagger: 0.2,
					ease: "power2.out",
					scrollTrigger: { trigger: ".service-list", start: "top 85%", end: "bottom 70%", scrub: 1 },
				});
				return () => {
					Object.assign(globe, views[0]);
					rotate(views[0]);
				};
			});

			return () => mm.revert();
		},
		{ scope: stageRef }
	);

	return (
		<div className="relative" ref={servicesRef}>
			<section id="services" aria-labelledby="services-title">
				<div
					ref={stageRef}
					data-dive-stage
					className="services-stage wrapper !h-auto grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-16 gap-y-10 items-center py-24 md:py-32 lg:min-h-screen"
				>
					<div data-dive-target className="services-planet relative mx-auto w-full max-w-[18rem] sm:max-w-sm lg:max-w-[34rem] lg:row-span-2">
						<ServicePlanet services={services} className="w-full h-auto overflow-visible" />
					</div>

					<div className="services-heading">
						<p className="text-sm md:text-base text-slate-400 uppercase tracking-[0.2em] font-[family-name:var(--font-geist-mono)] mb-3">
							Rota de serviços
						</p>
						<h2 id="services-title" className="text-5xl md:text-6xl font-bold text-cyan-400">
							O que eu faço
						</h2>
						{/* Progresso das paradas: só aparece na cena fixa do desktop */}
						<div aria-hidden="true" className="services-ticks hidden gap-2 mt-8">
							{services.map((s, i) => (
								<span key={s.id} className="relative h-0.5 w-12 overflow-hidden rounded-full bg-white/15">
									<span
										className={`service-tick absolute inset-0 origin-left bg-cyan-400 ${
											i === 0 ? "" : "scale-x-0"
										}`}
									/>
								</span>
							))}
						</div>
					</div>

					<ol className="service-list flex flex-col gap-12 lg:self-start">
						{services.map((service, i) => (
							<li key={service.id} className="service-panel">
								<div className="flex items-center gap-4 mb-4">
									<ServiceGlyph icon={service.icon} className="size-12 md:size-14 shrink-0 text-slate-200" />
									<span className="text-sm text-slate-400 tracking-[0.2em] font-[family-name:var(--font-geist-mono)]">
										{String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
									</span>
								</div>
								<h3 className="text-3xl md:text-4xl font-bold text-slate-50 mb-3">{service.title}</h3>
								<p className="text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed">
									{service.description}
								</p>
								<ul aria-label={`Tecnologias de ${service.title}`} className="flex flex-wrap gap-2 mt-6">
									{service.stack.map((tech) => (
										<li
											key={tech}
											className="px-3 py-1 rounded-full text-sm text-cyan-100 bg-cyan-400/10 ring-1 ring-inset ring-cyan-300/25"
										>
											{tech}
										</li>
									))}
								</ul>
								{service.projects.length > 0 && (
									<p className="mt-4 text-sm text-slate-400 font-[family-name:var(--font-geist-mono)]">
										Em projetos como {service.projects.join(" e ")}
									</p>
								)}
							</li>
						))}
					</ol>
				</div>
			</section>
		</div>
	);
}
