import { useRef } from "react";
import ActionLink from "../components/shared/ActionLink";
import BlackHole from "../components/blackhole/BlackHole";
import WormholeLink from "../components/blackhole/WormholeLink";
import FontelloIcon from "../components/shared/FontelloIcon";
import withBasePath from "../utils/functions/WithBasePath";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";
import { space } from "../utils/space";

const CV_FILE =
	"/Gabriel_Reverso_Pereira_-_Desenvolvimento_de_Software_e_Web.pdf";

export default function Contact() {
	const contactRef = useHeaderAnchor("contact");
	const revealRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena final — o buraco negro: as estrelas são puxadas para o centro, o
	 * buraco negro cresce até o tamanho final e "Contato" vem da profundidade,
	 * seguido do convite e dos botões. Tudo amarrado à rolagem.
	 */
	useGSAP(
		() => {
			const stage = revealRef.current;
			if (!stage) return;
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.timeline({
					defaults: { ease: "none" },
					scrollTrigger: {
						trigger: stage,
						start: "top bottom",
						end: "center center",
						scrub: 1,
					},
				})
					// Fechamento discreto: as estrelas se aproximam um pouco do centro
					.to(space, { converge: 0.4, duration: 1 }, 0)
					.to(space, { singularity: 1, ease: "power2.out", duration: 0.9 }, 0)
					.fromTo(
						".contact-hole",
						{ scale: 0.45, autoAlpha: 0, filter: "blur(16px)" },
						{ scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.7 },
						0
					)
					.fromTo(
						".contact-title",
						{ scale: 0.55, autoAlpha: 0, filter: "blur(12px)" },
						{ scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.45 },
						0.3
					)
					.from(".contact-copy > :not(h2)", { y: 40, autoAlpha: 0, duration: 0.2, stagger: 0.08 }, 0.5);
			});
			return () => {
				mm.revert();
				space.converge = 0;
				space.singularity = 0;
			};
		},
		{ scope: revealRef }
	);

	return (
		<div id="contact" className="relative overflow-hidden" ref={contactRef}>
			<section aria-labelledby="contact-title">
				<div
					ref={revealRef}
					className="wrapper grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] gap-8 lg:gap-12 items-center pt-20 md:pt-32 pb-24 md:pb-32"
				>
					{/* No celular o buraco negro vem antes do texto, menor */}
					{/* No desktop ele passa da própria coluna: a borda é só céu esmaecido */}
					<BlackHole className="contact-hole order-first lg:order-last w-full max-w-[22rem] sm:max-w-md mx-auto lg:mx-0 lg:w-[135%] lg:max-w-[46rem] lg:justify-self-center pointer-events-none" />
					<div className="contact-copy relative z-10 flex flex-col max-w-3xl">
						<h2
							id="contact-title"
							className="contact-title origin-left text-5xl md:text-6xl text-cyan-500 font-bold mb-8"
						>
							Contato
						</h2>
						<p
							className="text-2xl md:text-3xl leading-snug"
						>
							O que está esperando? Entre já em contato e torne seu
							projeto realidade!
						</p>
						<p className="text-lg md:text-xl mt-6">
							<a
								href="mailto:reversogabrielpereira@gmail.com"
								className="font-bold text-cyan-300 underline-offset-4 hover:underline break-all"
							>
								reversogabrielpereira@gmail.com
							</a>
						</p>
						<div className="flex flex-col sm:flex-row gap-4 mt-10">
							<ActionLink href="mailto:reversogabrielpereira@gmail.com" icon="icon-mail-alt" variant="primary" className="sm:flex-[1.3]">
								Enviar e-mail
							</ActionLink>
							<ActionLink href="https://www.linkedin.com/in/gabriel-reverso-pereira" external icon="icon-linkedin" className="sm:flex-1">
								LinkedIn
							</ActionLink>
							<ActionLink href={withBasePath(CV_FILE)} download icon="icon-download" className="sm:flex-1">
								Currículo
							</ActionLink>
						</div>
						{/* Atravessa o buraco negro de volta ao hiperespaço do início */}
						<WormholeLink className="inline-flex items-center gap-2 self-start mt-14 text-base text-slate-400 hover:text-cyan-300 transition-colors font-[family-name:var(--font-geist-mono)]">
							<FontelloIcon name={"icon-up-open"} />
							Voltar ao início
						</WormholeLink>
					</div>
				</div>
			</section>
		</div>
	);
}
