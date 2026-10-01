import { useRef } from "react";
import ExternalLink from "../components/shared/ExternalLink";
import BackgroundShape from "../components/shared/BackgroundShape";
import FontelloIcon from "../components/shared/FontelloIcon";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";

const LINK_CLASS =
	"text-purple-400 font-bold underline-offset-4 hover:underline";

export default function AboutMe() {
	const aboutRef = useHeaderAnchor("about-me");
	const stageRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena 2 — a chegada, sem fixar a seção: o nome vem de longe amarrado à
	 * rolagem e as formas chegam orbitando; com o título quase chegado, os
	 * parágrafos e botões entram de forma sutil, um bloco por vez.
	 */
	useGSAP(
		() => {
			const stage = stageRef.current;
			if (!stage) return;
			const mm = gsap.matchMedia();

			mm.add("(prefers-reduced-motion: no-preference)", () => {
				// Parágrafos e botões: entrada sutil, um bloco por vez (subida curta +
				// opacidade). Ficam ocultos até o título estar quase chegado e então
				// entram com tempo próprio (não ficam presos à rolagem)
				const textIn = gsap.from([".about-text", ".about-actions"], {
					y: 16,
					autoAlpha: 0,
					duration: 1.2,
					ease: "power2.out",
					stagger: 0.25,
					paused: true,
				});

				const arrival = gsap.timeline({
					defaults: { ease: "none" },
					// O progresso da timeline já inclui a suavização do scrub, então
					// acompanha o que está na tela: aos ~60% do título, o texto entra
					onUpdate: () => {
						if (arrival.progress() >= 0.6 && !textIn.isActive() && textIn.progress() === 0) {
							textIn.play();
						}
					},
					scrollTrigger: {
						trigger: stage,
						// A chegada começa com a seção a 55% da tela e se estende por um
						// trecho maior de rolagem, com mais inércia: entrada suave
						start: "top 55%",
						end: "top 0%",
						scrub: 2,
					},
				})
					.fromTo(
						".about-name",
						{ scale: 2.4, autoAlpha: 0, filter: "blur(14px)" },
						{ scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power3.out", duration: 0.7 },
						0
					)
					.from(".about-eyebrow", { y: 30, autoAlpha: 0, duration: 0.3 }, 0.1)
					.from(".about-location", { y: 30, autoAlpha: 0, duration: 0.3 }, 0.3)
					// As formas chegam orbitando até a composição
					.from(
						".about-shapes > *",
						{
							x: () => gsap.utils.random(-420, 420),
							y: () => gsap.utils.random(-320, 320),
							rotation: () => gsap.utils.random(-120, 120),
							scale: 0.3,
							autoAlpha: 0,
							ease: "power2.out",
							duration: 0.9,
							stagger: 0.05,
						},
						0
					);
			});

			return () => mm.revert();
		},
		{ scope: stageRef }
	);

	return (
		<div className="relative overflow-hidden" ref={aboutRef}>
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
						<p className="about-location text-2xl md:text-3xl mb-5 text-rose-300 font-bold">
							Ribeirão Preto, SP
						</p>
						<p className="about-text text-lg md:text-xl my-1.5">
							Sou estudante de{" "}
							<span className="text-cyan-600 font-bold">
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
								<span className="text-cyan-600 font-bold">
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
							<ExternalLink
								href="https://www.linkedin.com/in/gabriel-reverso-pereira"
								className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#0e76a8] text-white shadow-md shadow-[#0005] hover:bg-[#0f6086] transition-colors"
							>
								<FontelloIcon name={"icon-linkedin"} classStyling="text-2xl" />
								LinkedIn
							</ExternalLink>
							<a
								href="mailto:reversogabrielpereira@gmail.com"
								className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#a33939] text-white shadow-md shadow-[#0005] hover:bg-[#802626] transition-colors"
							>
								<FontelloIcon name={"icon-mail-alt"} classStyling="text-2xl" />
								E-mail
							</a>
						</div>
					</div>

					{/* Composição de formas: chega orbitando durante a cena */}
					<div
						aria-hidden="true"
						className="about-shapes relative hidden lg:block h-[28rem] text-sm xl:text-base"
					>
						<BackgroundShape height="xl" width="xl" rounded color="#5f0b81" left={"8%"} top={"4%"} zIndex={1} />
						<BackgroundShape height="lg" width="lg" rounded solid={false} color="white" left={"30%"} top={"16%"} zIndex={2} />
						<BackgroundShape height="md" width="md" rounded color="#016bd6" left={"56%"} top={"50%"} zIndex={3} />
						<BackgroundShape height="sm" width="sm" rounded color="#9a01d6" left={"2%"} top={"66%"} zIndex={3} />
						<BackgroundShape height="sm" width="sm" rounded color="#053eb0" left={"72%"} top={"8%"} zIndex={1} />
						<BackgroundShape height="md" width="md" rounded solid={false} color="white" left={"36%"} top={"64%"} zIndex={2} />
					</div>
				</div>
			</section>
		</div>
	);
}
