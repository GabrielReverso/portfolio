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
	 * Cena 2 — a chegada, o inverso do hero: lá os elementos vêm na direção do
	 * espectador e somem; aqui eles emergem do fundo da tela (pequenos,
	 * desfocados) até o lugar. Ordem: formas e título, depois localização e,
	 * só então, os parágrafos e botões. No desktop a seção encosta no fim da
	 * cena do hero e fica fixa durante a chegada; no celular, sem fixar.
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
									trigger: stage,
									start: "top top",
									end: "+=110%",
									pin: true,
									scrub: 1.5,
									anticipatePin: 1,
							  }
							: {
									trigger: stage,
									start: "top 75%",
									end: "top 10%",
									scrub: 1.5,
							  },
					})
						// As formas emergem do fundo, de perto do centro da composição
						.fromTo(
							".about-shapes > *",
							{ ...fromDepth(0.15, 6), rotation: () => gsap.utils.random(-45, 45) },
							{ ...settled, rotation: 0, duration: 0.6, stagger: 0.05 },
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
						// Respiro no fim da cena: tudo legível e parado
						.to({}, { duration: 0.25 });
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
