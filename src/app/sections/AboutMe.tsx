import { useRef } from "react";
import ExternalLink from "../components/shared/ExternalLink";
import ActionLink from "../components/shared/ActionLink";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, ScrollTrigger, useGSAP } from "../utils/gsap";
import softPin from "../utils/softPin";

const LINK_CLASS =
	"text-cyan-300 font-semibold underline decoration-cyan-300/40 underline-offset-4 hover:decoration-cyan-300";

export default function AboutMe() {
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
						.fromTo(
							".about-star > *",
							fromDepth(0.2, 10),
							{ ...settled, duration: 0.6, stagger: 0.06 },
							0
						)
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
						const pin = ScrollTrigger.create({
							trigger: section,
							pin: stage,
							start: "top top",
							end: "+=55%",
						});
						softPin(pin, stage, 0.06);
					}

					// Órbita lenta e contínua, independente da rolagem
					gsap.to(".about-orbit", { rotation: 360, duration: 90, ease: "none", repeat: -1 });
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
					className="wrapper !h-auto grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] gap-12 items-center py-24 md:py-32"
				>
					<div className="flex flex-col max-w-3xl">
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
								href="https://www.linkedin.com/in/gabriel-reverso-pereira"
								className={LINK_CLASS}
							>
								LinkedIn
							</ExternalLink>{" "}
							ou{" "}
							<span className="whitespace-nowrap">
								<a href="mailto:reversogabrielpereira@gmail.com" className={LINK_CLASS}>
									e-mail
								</a>
								!
							</span>
						</p>

						<div className="about-actions flex flex-col sm:flex-row gap-4 mt-10 max-w-xl">
							<ActionLink href="mailto:reversogabrielpereira@gmail.com" icon="icon-mail-alt" variant="primary" className="sm:flex-1">
								E-mail
							</ActionLink>
							<ActionLink href="https://www.linkedin.com/in/gabriel-reverso-pereira" external icon="icon-linkedin" className="sm:flex-1">
								LinkedIn
							</ActionLink>
						</div>
					</div>

					{/* Estrela distante: só luz, sem formas. Halo e raios de difração
					    em volta de um núcleo, com um planeta pequeno numa órbita lenta */}
					<div
						aria-hidden="true"
						className="about-star relative hidden lg:flex h-[28rem] items-center justify-center"
					>
						<div className="absolute size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(165,243,252,0.28)_0%,rgba(139,92,246,0.14)_32%,transparent_68%)]" />
						<div className="about-orbit absolute size-72 rounded-full border border-white/10">
							<span className="absolute left-1/2 -top-1.5 size-3 -translate-x-1/2 rounded-full bg-violet-300 shadow-[0_0_12px_2px_rgba(167,139,250,0.5)]" />
						</div>
						<div className="absolute w-[22rem] h-px bg-gradient-to-r from-transparent via-cyan-100/60 to-transparent" />
						<div className="absolute h-[16rem] w-px bg-gradient-to-b from-transparent via-cyan-100/50 to-transparent" />
						<div className="relative size-5 rounded-full bg-white shadow-[0_0_24px_6px_rgba(165,243,252,0.85),0_0_80px_28px_rgba(139,92,246,0.35)]" />
					</div>
				</div>
			</section>
		</div>
	);
}
