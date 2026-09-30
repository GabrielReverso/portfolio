"use client";

import { ComponentProps, useRef } from "react";
import LogoLink from "./shared/LogoLink";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";

type LogoName = ComponentProps<typeof LogoLink>["logoName"];

export interface TechItem {
	logoName: LogoName;
	link: string;
}

interface Props {
	items: TechItem[];
	/** Logos maiores e em cor plena (tecnologias principais) */
	important?: boolean;
	direction?: "left" | "right";
	/** Segundos para uma volta completa */
	duration?: number;
	label: string;
}

/**
 * Faixa de logos em loop contínuo (marquee). A lista é renderizada duas
 * vezes e a trilha anda 50% com GSAP, emendando sem corte. A faixa pausa
 * no hover/foco, acelera levemente com a velocidade da rolagem e para fora
 * da tela. Com movimento reduzido, vira uma lista estática (ver CSS).
 */
export default function TechMarquee({
	items,
	important = false,
	direction = "left",
	duration = 40,
	label,
}: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const root = rootRef.current;
			const track = trackRef.current;
			if (!root || !track) return;

			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				const loop = gsap.fromTo(
					track,
					{ xPercent: direction === "left" ? 0 : -50 },
					{
						xPercent: direction === "left" ? -50 : 0,
						duration,
						ease: "none",
						repeat: -1,
					}
				);

				let held = false;
				const hold = () => {
					held = true;
					gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true });
				};
				const release = () => {
					held = false;
					gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true });
				};
				root.addEventListener("pointerenter", hold);
				root.addEventListener("pointerleave", release);
				root.addEventListener("focusin", hold);
				root.addEventListener("focusout", release);

				ScrollTrigger.create({
					trigger: root,
					start: "top bottom",
					end: "bottom top",
					onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
					// A rolagem dá um "empurrão" na faixa, que depois volta ao ritmo
					onUpdate: (self) => {
						if (held) return;
						const boost = gsap.utils.clamp(
							1,
							4,
							1 + Math.abs(self.getVelocity()) / 700
						);
						gsap.to(loop, {
							timeScale: boost,
							duration: 0.25,
							overwrite: true,
							onComplete: () => {
								if (!held)
									gsap.to(loop, { timeScale: 1, duration: 1.2 });
							},
						});
					},
				});

				return () => {
					root.removeEventListener("pointerenter", hold);
					root.removeEventListener("pointerleave", release);
					root.removeEventListener("focusin", hold);
					root.removeEventListener("focusout", release);
				};
			});

			return () => mm.revert();
		},
		{ scope: rootRef }
	);

	const group = (copy: boolean) => (
		<ul
			className="marquee-group flex shrink-0 items-center gap-12 md:gap-16 pr-12 md:pr-16"
			aria-hidden={copy || undefined}
		>
			{items.map((item) => (
				<li key={item.logoName}>
					<LogoLink
						link={item.link}
						logoName={item.logoName}
						important={important}
						decorative={copy}
					/>
				</li>
			))}
		</ul>
	);

	return (
		<div
			ref={rootRef}
			role="region"
			aria-label={label}
			className="marquee relative w-full overflow-hidden py-4"
		>
			<div ref={trackRef} className="marquee-track flex w-max">
				{group(false)}
				{group(true)}
			</div>
		</div>
	);
}
