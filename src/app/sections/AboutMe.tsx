import { useRef } from "react";
import ExternalLink from "../components/shared/ExternalLink";
import BackgroundShape from "../components/shared/BackgroundShape";
import FontelloIcon from "../components/shared/FontelloIcon";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, SplitText, useGSAP } from "../utils/gsap";

const LINK_CLASS =
	"text-purple-400 font-bold underline-offset-4 hover:underline";

export default function AboutMe() {
	const aboutRef = useHeaderAnchor("about-me", { threshold: 0.01 });
	const stageRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena 2 — a chegada: o nome vem de longe, os parágrafos se iluminam
	 * palavra a palavra com a rolagem (leitura guiada) e as formas chegam
	 * orbitando. No desktop a seção fica fixa durante a cena.
	 */
	useGSAP(
		() => {
			const stage = stageRef.current;
			if (!stage) return;
			const mm = gsap.matchMedia();

			mm.add(
				{
					desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
				},
				(context) => {
					const { desktop } = context.conditions as { desktop: boolean };
					const words = SplitText.create(".about-text", {
						type: "words",
						aria: "none",
					}).words;

					const scene = gsap.timeline({
						defaults: { ease: "none" },
						scrollTrigger: desktop
							? {
									trigger: stage,
									start: "top top",
									end: "+=120%",
									pin: true,
									scrub: 1,
									anticipatePin: 1,
							  }
							: {
									trigger: stage,
									start: "top 80%",
									end: "bottom 65%",
									scrub: 1,
							  },
					});

					scene
						.fromTo(
							".about-name",
							{ scale: 2.4, autoAlpha: 0, filter: "blur(14px)" },
							{ scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.3 },
							0
						)
						.from(".about-eyebrow", { y: 30, autoAlpha: 0, duration: 0.15 }, 0.05)
						.from(".about-location", { y: 30, autoAlpha: 0, duration: 0.15 }, 0.2)
						// Leitura guiada: cada palavra acende na sua vez
						.fromTo(
							words,
							{ opacity: 0.12 },
							{ opacity: 1, duration: 0.05, stagger: { amount: 0.5 } },
							0.28
						)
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
								duration: 0.55,
								stagger: 0.04,
							},
							0.05
						)
						.from(
							".about-actions > *",
							{ y: 40, autoAlpha: 0, duration: 0.12, stagger: 0.04 },
							0.8
						);
				}
			);

			return () => mm.revert();
		},
		{ scope: stageRef }
	);

	return (
		<div className="relative overflow-hidden" ref={aboutRef}>
			<section id="about-me" aria-labelledby="about-me-title">
				<div
					ref={stageRef}
					className="wrapper !h-auto grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] gap-12 items-center py-24 lg:min-h-screen"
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
