import { useRef } from "react";
import ExternalLink from "../components/shared/ExternalLink";
import ActionLink from "../components/shared/ActionLink";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, ScrollTrigger, useGSAP } from "../utils/gsap";
import softPin from "../utils/softPin";
import HomeSystem from "../components/system/HomeSystem";
import type { Service } from "../components/planet/services";
import { homeDive, SWAP_POINT } from "../components/system/orbits";
import type { SiteContact } from "../content/contact";

const LINK_CLASS =
	"text-cyan-300 font-semibold underline decoration-cyan-300/40 underline-offset-4 hover:decoration-cyan-300";

interface Props {
	contact: SiteContact;
	/** Os serviços definem o planeta de casa (mesmo planeta do "O que eu faço") */
	services: Service[];
}

export default function AboutMe({ contact, services }: Props) {
	const aboutRef = useHeaderAnchor("about-me");
	const stageRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena 2 — a chegada, o inverso do hero: lá os elementos vêm na direção do
	 * espectador e somem; aqui eles emergem do fundo da tela (pequenos,
	 * desfocados) até o lugar. Ordem: estrela e título, depois localização e,
	 * só então, os parágrafos e botões. No desktop a revelação começa ainda
	 * durante a desaceleração do hiperespaço (a seção encosta no fim da cena
	 * do hero) e termina quando chega ao topo; ali ela fica fixa por um tempo,
	 * já legível. Assim não sobra tela vazia entre as duas cenas.
	 */
	useGSAP(
		() => {
			const stage = stageRef.current;
			if (!stage) return;
			// Medidas na <section>, que não se desloca (o palco recebe o softPin)
			const section = stage.parentElement ?? stage;
			const mm = gsap.matchMedia();

			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
				},
				(context) => {
					const { desktop } = context.conditions as { desktop: boolean };
					const fromDepth = (scale: number, blur: number) => ({
						scale,
						autoAlpha: 0,
						filter: `blur(${blur}px)`,
					});
					const settled = { scale: 1, autoAlpha: 1, filter: "blur(0px)" };

					gsap.timeline({
						defaults: { ease: "power2.out" },
						scrollTrigger: desktop
							? {
									trigger: section,
									start: "top 85%",
									end: "top top",
									scrub: 1,
							  }
							: {
									trigger: stage,
									start: "top 75%",
									end: "top 10%",
									scrub: 1.5,
							  },
					})
						// A estrela distante acende do fundo: halo, órbita, raios e núcleo
						.fromTo(".home-system", fromDepth(0.2, 10), { ...settled, duration: 0.6 }, 0)
						.fromTo(".about-eyebrow", fromDepth(0.5, 8), { ...settled, duration: 0.3 }, 0.05)
						.fromTo(".about-name", fromDepth(0.25, 14), { ...settled, duration: 0.45 }, 0.1)
						.fromTo(".about-location", fromDepth(0.5, 8), { ...settled, duration: 0.3 }, 0.35)
						// Só depois do título: parágrafos e botões, mais sutis
						.fromTo(
							[".about-text", ".about-actions"],
							{ ...fromDepth(0.9, 4), y: 12 },
							{ ...settled, y: 0, duration: 0.3, stagger: 0.1 },
							0.55
						)
						// Respiro no fim da revelação
						.to({}, { duration: 0.1 });

					// Desktop: pausa de leitura, com tudo já no lugar
					if (desktop) {
						// Pausa de leitura e, em seguida, o mergulho: o texto sai e o
						// sistema leva o planeta "home" até o lugar do planeta de
						// Serviços (HomeSystem lê homeDive.progress a cada quadro).
						const scene = gsap.timeline({
							scrollTrigger: {
								trigger: section,
								pin: stage,
								start: "top top",
								end: "+=130%",
								scrub: 0.6,
							},
						})
							.to({}, { duration: 0.45 })
							.to(".about-copy", { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, 0.45)
							.to(homeDive, { progress: 1, duration: 0.55, ease: "none" }, 0.45);
						// O sistema não entra no softPin: o planeta precisa ficar parado
						// na tela até a troca
						const system = stage.querySelector(".about-system");
						if (scene.scrollTrigger) softPin(scene.scrollTrigger, stage, 0.06, system ? [system] : []);

						// Troca: quando a seção de Serviços aparece, o planeta "home"
						// some no mesmo lugar em que o planeta de Serviços surge. O
						// elemento vai direto: um seletor seria procurado só dentro do
						// escopo desta cena (stageRef) e cairia no topo da página.
						const next = document.getElementById("services");
						if (next) {
							// Mesmo ponto em que o planeta de Serviços aparece (Services)
							ScrollTrigger.create({
								trigger: next,
								start: SWAP_POINT,
								onEnter: () => (homeDive.fade = 1),
								onLeaveBack: () => (homeDive.fade = 0),
							});
						}
					}

					return () => {
						homeDive.progress = 0;
						homeDive.fade = 0;
					};
				}
			);

			return () => mm.revert();
		},
		{ scope: stageRef }
	);

	return (
		<div className="about-root relative" ref={aboutRef}>
			<section id="about-me" aria-labelledby="about-me-title">
				<div
					ref={stageRef}
					className="wrapper !h-auto grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 items-center py-24 md:py-32"
				>
					<div className="about-copy flex flex-col max-w-3xl">
						<p className="about-eyebrow text-2xl md:text-3xl mb-2 font-bold">
							Sobre mim
						</p>
						<h2
							id="about-me-title"
							className="about-name origin-left text-4xl md:text-5xl mb-3 text-cyan-400 font-bold"
						>
							Gabriel Reverso Pereira
						</h2>
						<p className="about-location text-base md:text-lg mb-6 text-slate-400 uppercase tracking-[0.2em] font-[family-name:var(--font-geist-mono)]">
							Ribeirão Preto, SP
						</p>
						<p className="about-text text-lg md:text-xl my-1.5">
							Sou estudante de{" "}
							<span className="text-slate-50 font-semibold">
								Engenharia da Computação
							</span>{" "}
							na{" "}
							<ExternalLink href="https://www.unaerp.br" className={LINK_CLASS}>
								UNAERP
							</ExternalLink>{" "}
							e formado em{" "}
							{/* nowrap: a pontuação fica colada ao destaque (a divisão em
							    palavras da cena a trataria como palavra solta) */}
							<span className="whitespace-nowrap">
								<span className="text-slate-50 font-semibold">
									Técnico de Automação Industrial
								</span>
								.
							</span>{" "}
							Tenho experiência em projetos que reforçaram minha
							paixão pelo desenvolvimento de software.
						</p>
						<p className="about-text text-lg md:text-xl my-1.5">
							Adoro desafios e resolver problemas de forma criativa.
							Trabalho com desenvolvimento web e mobile, utilizando
							tecnologias como{" "}
							<span className="whitespace-nowrap">
								<ExternalLink href="https://react.dev" className={LINK_CLASS}>
									React
								</ExternalLink>
								,
							</span>{" "}
							<ExternalLink href="https://reactnative.dev" className={LINK_CLASS}>
								React Native
							</ExternalLink>{" "}
							e{" "}
							<span className="whitespace-nowrap">
								<ExternalLink href="https://nextjs.org" className={LINK_CLASS}>
									Next.js
								</ExternalLink>
								,
							</span>{" "}
							além de gostar de explorar outros frameworks para
							adquirir novos conhecimentos.
						</p>
						<p className="about-text text-lg md:text-xl my-1.5">
							Nos momentos de lazer, me dedico a jogos e cultivo minha
							paixão por plantas carnívoras. Se quiser saber mais ou
							colaborar comigo, entre em contato pelo{" "}
							<ExternalLink
								href={contact.linkedin}
								className={LINK_CLASS}
							>
								LinkedIn
							</ExternalLink>{" "}
							ou{" "}
							<span className="whitespace-nowrap">
								<a href={`mailto:${contact.email}`} className={LINK_CLASS}>
									e-mail
								</a>
								!
							</span>
						</p>

						<div className="about-actions flex flex-col sm:flex-row gap-4 mt-10 max-w-xl">
							<ActionLink href={`mailto:${contact.email}`} icon="icon-mail-alt" variant="primary" className="sm:flex-1">
								E-mail
							</ActionLink>
							<ActionLink href={contact.linkedin} external icon="icon-linkedin" className="sm:flex-1">
								LinkedIn
							</ActionLink>
						</div>
					</div>

					{/* Sistema inventado: estrela e planetas em órbita; o planeta índigo
					    com anel é o mesmo de "O que eu faço" (o mergulho parte dele).
					    No celular, menor e acima do texto */}
					<div className="about-system order-first lg:order-none mx-auto w-full max-w-[20rem] sm:max-w-md lg:mx-0 lg:w-[125%] lg:max-w-none">
						<HomeSystem services={services} />
					</div>
				</div>
			</section>
		</div>
	);
}
