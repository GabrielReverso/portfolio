import { useRef } from "react";
import ExternalLink from "../components/shared/ExternalLink";
import withBasePath from "../utils/functions/WithBasePath";
import BackgroundShape from "../components/shared/BackgroundShape";
import FontelloIcon from "../components/shared/FontelloIcon";
import GoToStartShape from "../components/GoToStartShape";
import useHeaderAnchor from "../utils/hooks/UseHeaderAnchor";
import { gsap, useGSAP } from "../utils/gsap";
import { space } from "../utils/space";

const CV_FILE =
	"/Gabriel_Reverso_Pereira_-_Desenvolvimento_de_Software_e_Web.pdf";

export default function Contact() {
	const contactRef = useHeaderAnchor("contact");
	const revealRef = useRef<HTMLDivElement>(null);

	/**
	 * Cena 6 — o final: as estrelas se aproximam suavemente do centro; "Contato" vem da profundidade, o convite e os botões sobem e
	 * as formas se encaixam. Tudo amarrado à rolagem.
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
					.fromTo(
						".contact-title",
						{ scale: 0.55, autoAlpha: 0, filter: "blur(12px)" },
						{ scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.45 },
						0.3
					)
					.from(".contact-copy > :not(h2)", { y: 40, autoAlpha: 0, duration: 0.2, stagger: 0.08 }, 0.5)
					.from(
						".contact-shapes > *",
						{
							x: () => gsap.utils.random(-360, 360),
							y: () => gsap.utils.random(-260, 260),
							rotation: () => gsap.utils.random(-90, 90),
							scale: 0.3,
							autoAlpha: 0,
							ease: "power2.out",
							duration: 0.5,
							stagger: 0.04,
						},
						0.3
					);
			});
			return () => {
				mm.revert();
				space.converge = 0;
			};
		},
		{ scope: revealRef }
	);

	return (
		<div id="contact" className="relative overflow-hidden" ref={contactRef}>
			<section aria-labelledby="contact-title">
				<div
					ref={revealRef}
					className="wrapper grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] gap-12 items-center pt-20 md:pt-32 pb-24 md:pb-32"
				>
					<div className="contact-copy flex flex-col max-w-3xl">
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
								className="font-bold text-purple-400 underline-offset-4 hover:underline break-all"
							>
								reversogabrielpereira@gmail.com
							</a>
						</p>
						<div
							className="flex flex-col sm:flex-row gap-4 mt-10"
						>
							<a
								href="mailto:reversogabrielpereira@gmail.com"
								className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#a33939] text-white shadow-md shadow-[#0005] hover:bg-[#802626] transition-colors"
							>
								<FontelloIcon
									name={"icon-mail-alt"}
									classStyling="text-2xl"
								/>
								E-mail
							</a>
							<ExternalLink
								href="https://www.linkedin.com/in/gabriel-reverso-pereira"
								className="flex items-center justify-center gap-1 h-16 w-full rounded-xl text-xl font-bold bg-[#0e76a8] text-white shadow-md shadow-[#0005] hover:bg-[#0f6086] transition-colors"
							>
								<FontelloIcon
									name={"icon-linkedin"}
									classStyling="text-2xl"
								/>
								LinkedIn
							</ExternalLink>
							<a
								href={withBasePath(CV_FILE)}
								download
								className="flex items-center justify-center gap-2 h-16 w-full rounded-xl text-xl font-bold bg-[#24292e] shadow-md shadow-[#0005] hover:bg-[#191d22] transition-colors"
							>
								<FontelloIcon name={"icon-download"} />
								Currículo
							</a>
						</div>
					</div>

					{/* Formas convergem pela direita; a forma roxa leva de volta ao início */}
					<div
						className="relative h-64 md:h-80 lg:h-[26rem] text-[0.6rem] md:text-sm xl:text-base"
					>
						<div aria-hidden="true" className="contact-shapes absolute inset-0">
							<BackgroundShape height="lg" width="md" rounded color="#0193d6" left={"8%"} top={"4%"} zIndex={1} />
							<BackgroundShape height="lg" width="lg" rounded color="#fff" solid={false} left={"38%"} top={"14%"} zIndex={2} />
							<BackgroundShape height="lg" width="lg" rounded color="#4f01d6" left={"2%"} top={"46%"} zIndex={3} />
							<BackgroundShape height="sm" width="sm" rounded color="#af01d6" left={"70%"} top={"0%"} zIndex={3} />
							<BackgroundShape height="sm" width="md" rounded color="#fff" solid={false} left={"30%"} top={"66%"} zIndex={4} />
						</div>
						<GoToStartShape
							height="md"
							width="sm"
							color="#8101d6"
							left={"66%"}
							top={"52%"}
							zIndex={5}
							href="#home"
						/>
					</div>
				</div>
			</section>
		</div>
	);
}
