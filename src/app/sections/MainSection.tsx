import { useRef } from "react";
import Typewriter from "typewriter-effect";
import Image from "next/image";
import FontelloIcon from "../components/shared/FontelloIcon";
import ExternalLink from "../components/shared/ExternalLink";
import ResponsiveIconScroll from "../components/IconScroll/ResponsiveIconScroll";
import BackgroundShape from "../components/shared/BackgroundShape";
import StarField from "../components/StarField";
import HeroConstellation, { Signature } from "../components/HeroConstellation";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import useReducedMotion from "../utils/hooks/UseReducedMotion";
import withBasePath from "../utils/functions/WithBasePath";
import { gsap, ScrollTrigger, useGSAP } from "../utils/gsap";

const CV_FILE =
	"/Gabriel_Reverso_Pereira_-_Desenvolvimento_de_Software_e_Web.pdf";

export default function MainSection() {
	const homeRef = useHeaderAnchor("home");
	const sectionRef = useRef<HTMLElement>(null);
	const reducedMotion = useReducedMotion();

	const { contextSafe } = useGSAP(
		() => {
			const mm = gsap.matchMedia();

			mm.add(
				{
					motion: "(prefers-reduced-motion: no-preference)",
					finePointer: "(pointer: fine)",
				},
				(context) => {
					const { motion, finePointer } = context.conditions as {
						motion: boolean;
						finePointer: boolean;
					};

					if (!motion) {
						// Sem animação: tudo já aparece no estado final
						gsap.set(".hero-deco", { autoAlpha: 1 });
						gsap.set("[data-signature-line]", { strokeDashoffset: 0 });
						return;
					}

					// Entrada: formas surgem, a constelação se desenha e as
					// quatro estrelas-assinatura acendem uma a uma
					const intro = gsap.timeline({ delay: 0.3 });
					intro
						.to(".hero-deco", { autoAlpha: 1, duration: 0.01 })
						.from("[data-depth]", {
							scale: 0,
							duration: 1.1,
							ease: "expo.out",
							stagger: { each: 0.08, from: "random" },
						})
						.fromTo(
							"[data-signature-line]",
							{ strokeDashoffset: 1 },
							{
								strokeDashoffset: 0,
								duration: 0.7,
								ease: "power2.inOut",
								stagger: 0.18,
							},
							"-=0.6"
						)
						.from(
							".signature-star__dot",
							{
								scale: 0,
								duration: 0.6,
								ease: "back.out(3)",
								stagger: 0.18,
							},
							"<"
						)
						.from(
							".signature-star__label",
							{
								autoAlpha: 0,
								x: -8,
								duration: 0.5,
								ease: "power2.out",
								stagger: 0.18,
							},
							"<0.15"
						);

					// Formas (data-depth) e foto (data-parallax) se deslocam em camadas
					const depthEls = gsap.utils.toArray<HTMLElement>(
						"[data-depth], [data-parallax]"
					);
					const depthOf = (el: HTMLElement) =>
						Number(el.dataset.depth ?? el.dataset.parallax);

					if (finePointer) {
						// Parallax pelo cursor, suavizado com quickTo (sem re-render)
						const movers = depthEls.map((el) => {
							const depth = depthOf(el);
							return {
								depth,
								x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
								y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
							};
						});
						const section = sectionRef.current;
						const onMove = (ev: PointerEvent) => {
							if (!section) return;
							const rect = section.getBoundingClientRect();
							const nx = (ev.clientX - rect.left) / rect.width;
							const ny = (ev.clientY - rect.top) / rect.height;
							movers.forEach((m) => {
								m.x(nx * -m.depth);
								m.y(ny * -m.depth);
							});
						};
						section?.addEventListener("pointermove", onMove);
						return () =>
							section?.removeEventListener("pointermove", onMove);
					}

					// Toque: parallax guiado pela rolagem
					depthEls.forEach((el) => {
						gsap.to(el, {
							y: () => depthOf(el) * -1.2,
							ease: "none",
							scrollTrigger: {
								trigger: sectionRef.current,
								start: "top top",
								end: "bottom top",
								scrub: true,
							},
						});
					});
					ScrollTrigger.refresh();
				}
			);

			return () => mm.revert();
		},
		{ scope: sectionRef }
	);

	/** Faz a estrela da palavra digitada brilhar */
	const pulse = contextSafe((signature: Signature) => {
		if (reducedMotion) return;
		gsap.fromTo(
			`[data-signature="${signature}"] .signature-star__dot`,
			{ scale: 1 },
			{
				scale: 1.9,
				duration: 0.35,
				ease: "power2.out",
				yoyo: true,
				repeat: 1,
			}
		);
	});

	return (
		<section
			id="home"
			ref={sectionRef}
			aria-label="Apresentação"
			className="relative w-full min-h-[800px] h-[calc(100vh-5rem)] gradient-background mt-20 overflow-hidden"
		>
			<StarField />
			<div className="hero-wrapper relative z-10 flex flex-row items-start gap-8">
				<div id="main-section" className="pt-10 md:pt-32" ref={homeRef}>
					<h1>
						<span className="block text-2xl md:text-3xl font-normal">
							Olá, eu sou o
						</span>
						<span className="block font-bold text-6xl md:text-7xl mt-4 text-cyan-400">
							Gabriel
						</span>
					</h1>
					<div className="flex flex-row flex-wrap gap-x-3 mt-6 items-center font-[family-name:var(--font-geist-mono)]">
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
										.callFunction(() => pulse("mobile"))
										.pauseFor(2500)
										.deleteAll()
										.typeString(
											'<span class="Typewriter__desktop">Desktop</span>'
										)
										.callFunction(() => pulse("desktop"))
										.pauseFor(2500)
										.deleteAll()
										.typeString(
											'<span class="Typewriter__web">Web</span>'
										)
										.callFunction(() => pulse("web"))
										.pauseFor(2500)
										.deleteAll()
										.start();
								}}
							/>
						)}
					</div>
					<p className="mt-6 text-lg md:text-xl text-slate-300 max-w-xl">
						Apps mobile, desktop e web, com a ponte para o hardware.
						Estudante de Engenharia da Computação na UNAERP ·
						Ribeirão Preto, SP.
					</p>
					<div className="flex flex-col items-center md:flex-row gap-4 mt-10">
						<a
							href={withBasePath(CV_FILE)}
							download
							className="animated-shadow relative flex items-center justify-center gap-2 h-16 w-full md:w-56 rounded-xl text-xl font-bold bg-[#a33939] text-white shadow-md shadow-[#0005] hover:bg-[#802626] transition-colors"
						>
							<FontelloIcon name={"icon-download"} />
							Baixar currículo
						</a>
						<ExternalLink
							href="https://www.linkedin.com/in/gabriel-reverso-pereira"
							className="flex items-center justify-center gap-1 h-16 w-full md:w-40 rounded-xl text-xl font-bold bg-[#0e76a8] text-white shadow-md shadow-[#0005] hover:bg-[#0f6086] transition-colors"
						>
							<FontelloIcon
								name={"icon-linkedin"}
								classStyling="text-2xl"
							/>
							LinkedIn
						</ExternalLink>
						<ExternalLink
							href="https://github.com/GabrielReverso"
							className="flex items-center justify-center gap-1 h-16 w-full md:w-40 rounded-xl text-xl font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
						>
							<FontelloIcon
								name={"icon-github-circled"}
								classStyling="text-2xl"
							/>
							GitHub
						</ExternalLink>
					</div>
					<a
						href="#about-me"
						className="inline-flex flex-row mt-10 items-center gap-4 text-xl hover:text-cyan-400 transition-colors"
					>
						Veja mais
						<ResponsiveIconScroll />
					</a>
				</div>
				<div className="hero-picture relative shrink-0 self-center mt-10 text-[0.625rem] md:text-xs lg:text-base">
					<div className="hero-deco">
						<BackgroundShape height="xl" width="lg" rounded color="#053eb0" left={"65%"} top={"40%"} zIndex={1} depth={50} />
						<BackgroundShape height="md" width="md" rounded color="#016bd6" left={"10%"} top={"70%"} zIndex={1} depth={30} />
						<BackgroundShape height="md" width="sm" rounded color="#9a01d6" left={"70%"} top={"10%"} zIndex={1} depth={25} />
						<BackgroundShape height="sm" width="sm" rounded color="#5f0b81" left={"-10%"} top={"8%"} zIndex={1} depth={40} />
						<BackgroundShape height="xl" width="xl" rounded color="#6037ad" left={"10%"} top={"2%"} zIndex={1} depth={25} />
						<BackgroundShape height="xl" width="xl" rounded color="white" left={"18%"} top={"10%"} zIndex={1} solid={false} depth={20} />
					</div>
					<div className="relative z-10" data-parallax={10}>
						<Image
							className="relative w-full h-auto"
							src={require("../assets/gabriel.webp")}
							alt="Foto de Gabriel Reverso Pereira"
							unoptimized
							priority
						/>
						<HeroConstellation />
					</div>
				</div>
			</div>
		</section>
	);
}
