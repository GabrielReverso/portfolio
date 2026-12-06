import { useRef } from "react";
import Typewriter from "typewriter-effect";
import Image from "next/image";
import ActionLink from "../components/shared/ActionLink";
import ResponsiveIconScroll from "../components/IconScroll/ResponsiveIconScroll";
import BackgroundShape from "../components/shared/BackgroundShape";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import useReducedMotion from "../utils/hooks/UseReducedMotion";
import { gsap, SplitText, useGSAP } from "../utils/gsap";
import { space } from "../utils/space";
import type { SiteContact } from "../content/contact";

interface Props {
	contact: SiteContact;
}

export default function MainSection({ contact }: Props) {
	const homeRef = useHeaderAnchor("home");
	const sectionRef = useRef<HTMLElement>(null);
	const reducedMotion = useReducedMotion();

	useGSAP(
		() => {
			const section = sectionRef.current;
			if (!section) return;
			const mm = gsap.matchMedia();

			mm.add(
				{
					desktop:
						"(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
					mobile:
						"(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
					finePointer: "(pointer: fine)",
				},
				(context) => {
					const { desktop, mobile, finePointer } = context.conditions as {
						desktop: boolean;
						mobile: boolean;
						finePointer: boolean;
					};

					if (!desktop && !mobile) {
						// Movimento reduzido: tudo no estado final, sem cena
						gsap.set(".hero-deco", { autoAlpha: 1 });
						return;
					}

					// Chegada: as formas surgem; texto e foto já estão visíveis
					gsap.timeline({ delay: 0.3 })
						.to(".hero-deco", { autoAlpha: 1, duration: 0.01 })
						.from("[data-depth]", {
							scale: 0,
							duration: 1.1,
							ease: "expo.out",
							stagger: { each: 0.08, from: "random" },
						});

					// Parallax pelo cursor nas camadas internas (sem conflito com a
					// cena, que anima os contêineres externos)
					let cleanupPointer = () => {};
					if (finePointer) {
						const movers = gsap.utils
							.toArray<HTMLElement>("[data-depth], [data-parallax]")
							.map((el) => ({
								depth: Number(el.dataset.depth ?? el.dataset.parallax),
								x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
								y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
							}));
						const onMove = (ev: PointerEvent) => {
							const rect = section.getBoundingClientRect();
							const nx = (ev.clientX - rect.left) / rect.width;
							const ny = (ev.clientY - rect.top) / rect.height;
							movers.forEach((m) => {
								m.x(nx * -m.depth);
								m.y(ny * -m.depth);
							});
						};
						section.addEventListener("pointermove", onMove);
						cleanupPointer = () =>
							section.removeEventListener("pointermove", onMove);
					}

					// Cena 1 — saída: a câmera avança, Gabriel sai de cena e o céu
					// escurece em dobra espacial. Tudo amarrado à rolagem.
					const name = SplitText.create(".hero-name", { type: "chars", aria: "none" });

					const scene = gsap.timeline({
						defaults: { ease: "none" },
						scrollTrigger: {
							trigger: section,
							// No celular o hero é mais alto que a tela: fixa quando a base
							// (com a foto) encosta no fim da tela
							start: desktop ? "top top" : "bottom bottom",
							// Cena mais longa: a dobra espacial ganha um patamar sustentado
							end: desktop ? "+=200%" : "+=130%",
							pin: true,
							// Mais inércia: a câmera segue a rolagem sem trancos
							scrub: 1.5,
						},
					});

					scene
						// Linha do tempo de 1.6: o conteúdo sai até ~0.65; a dobra espacial
						// sobe, fica no máximo (patamar) e só então desacelera devagar
						.to(space, { darkness: 1, duration: 0.9 }, 0)
						.to(space, { warp: 1, ease: "power2.in", duration: 0.45 }, 0.15)
						.to(space, { warp: 1, duration: 0.5 }, 0.6)
						.to(space, { warp: 0, ease: "power2.inOut", duration: 0.5 }, 1.1)
						// Zoom no rosto e saída da foto
						.to(
							".hero-photo",
							{ scale: 1.5, yPercent: -6, ease: "power1.in", duration: 0.6 },
							0
						)
						.to(".hero-photo", { autoAlpha: 0, duration: 0.3 }, 0.35)
						// As formas passam pela câmera
						.to(
							".hero-shapes",
							{ scale: 2.6, autoAlpha: 0, ease: "power2.in", duration: 0.55 },
							0.05
						)
						// O nome vem na direção do espectador e se dissolve
						.to(
							name.chars,
							{
								scale: 3.4,
								autoAlpha: 0,
								filter: "blur(8px)",
								ease: "power2.in",
								duration: 0.4,
								stagger: { each: 0.035, from: "center" },
							},
							0.08
						)
						.to(
							".hero-fade",
							{
								y: -48,
								autoAlpha: 0,
								ease: "power1.in",
								duration: 0.3,
								stagger: 0.05,
							},
							0
						);

					return () => {
						cleanupPointer();
						space.darkness = 0;
						space.warp = 0;
					};
				}
			);

			return () => mm.revert();
		},
		{ scope: sectionRef }
	);

	return (
		<section
			id="home"
			ref={sectionRef}
			// Recebe o foco ao voltar pelo buraco de minhoca
			tabIndex={-1}
			aria-label="Apresentação"
			className="hero relative w-full min-h-[800px] h-screen pt-20 overflow-hidden"
		>
			<div className="hero-wrapper relative z-10">
				<div id="main-section" className="pt-10 md:pt-24" ref={homeRef}>
					<h1>
						<span className="hero-fade block text-2xl md:text-3xl font-normal">
							Olá, eu sou o
						</span>
						{/* O nome é dividido em letras na animação: as letras ficam
						    fora da árvore de acessibilidade e o leitor lê esta cópia */}
						<span className="sr-only">Gabriel</span>
						<span
							aria-hidden="true"
							className="hero-name block font-bold text-6xl md:text-7xl mt-4 text-cyan-400"
						>
							Gabriel
						</span>
					</h1>
					<div className="hero-fade flex flex-row flex-wrap gap-x-3 mt-6 items-center font-[family-name:var(--font-geist-mono)]">
						<p className="text-3xl md:text-5xl">Desenvolvedor</p>
						{reducedMotion ? (
							<p className="text-3xl md:text-5xl text-violet-300">
								Mobile, Desktop e Web
							</p>
						) : (
							<Typewriter
								options={{ loop: true }}
								onInit={(typewriter) => {
									typewriter
										.typeString(
											'<span class="Typewriter__mobile">Mobile</span>'
										)
										.pauseFor(2500)
										.deleteAll()
										.typeString(
											'<span class="Typewriter__desktop">Desktop</span>'
										)
										.pauseFor(2500)
										.deleteAll()
										.typeString(
											'<span class="Typewriter__web">Web</span>'
										)
										.pauseFor(2500)
										.deleteAll()
										.start();
								}}
							/>
						)}
					</div>
					<p className="hero-fade mt-6 text-lg md:text-xl text-slate-300 max-w-xl">
						Apps mobile, desktop e web, com a ponte para o hardware.
						Estudante de Engenharia da Computação na UNAERP ·
						Ribeirão Preto, SP.
					</p>
					<div className="hero-fade flex flex-col items-stretch md:flex-row md:items-center gap-4 mt-10">
						<ActionLink href={contact.resume} download icon="icon-download" variant="primary" glow>
							Baixar currículo
						</ActionLink>
						<ActionLink href={contact.linkedin} external icon="icon-linkedin">
							LinkedIn
						</ActionLink>
						<ActionLink href={contact.github} external icon="icon-github-circled">
							GitHub
						</ActionLink>
					</div>
					<a
						href="#about-me"
						className="hero-fade inline-flex flex-row mt-10 items-center gap-4 text-xl hover:text-cyan-400 transition-colors"
					>
						Veja mais
						<ResponsiveIconScroll />
					</a>
				</div>
				<div className="hero-picture relative mt-10 select-none text-[0.625rem] md:text-xs lg:text-base">
					<div className="hero-shapes absolute inset-0">
						<div className="hero-deco absolute inset-0">
						<BackgroundShape height="xl" width="lg" rounded color="#053eb0" left={"65%"} top={"40%"} zIndex={1} depth={50} />
						<BackgroundShape height="md" width="md" rounded color="#016bd6" left={"10%"} top={"70%"} zIndex={1} depth={30} />
						<BackgroundShape height="md" width="sm" rounded color="#9a01d6" left={"70%"} top={"10%"} zIndex={1} depth={25} />
						<BackgroundShape height="sm" width="sm" rounded color="#5f0b81" left={"-10%"} top={"8%"} zIndex={1} depth={40} />
						<BackgroundShape height="xl" width="xl" rounded color="#6037ad" left={"10%"} top={"2%"} zIndex={1} depth={25} />
						<BackgroundShape height="xl" width="xl" rounded color="white" left={"18%"} top={"10%"} zIndex={1} solid={false} depth={20} />
						</div>
					</div>
					<div className="hero-photo relative z-10 top-10 lg:top-16 [mask-image:linear-gradient(to_bottom,#000_72%,transparent)] min-[1600px]:[mask-image:linear-gradient(to_bottom,#000_88%,transparent)]">
						<div data-parallax={10}>
							<Image
								className="relative block w-full h-auto"
								src={require("../assets/gabriel.webp")}
								alt="Foto de Gabriel Reverso Pereira"
								sizes="(min-width: 2200px) 920px, (min-width: 1600px) 820px, (min-width: 1024px) 40vw, 90vw"
								priority
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
