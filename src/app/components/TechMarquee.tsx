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
	/** Quantas vezes a lista se repete em cada volta, para cobrir faixas largas */
	repeat?: number;
}

/**
 * Faixa de blocos de logos em loop contínuo (marquee). A lista é renderizada
 * duas vezes e a trilha anda 50% com GSAP, emendando sem corte. O ritmo é
 * constante (a rolagem não interfere); a faixa pausa no hover/foco e para
 * fora da tela. Com movimento reduzido, vira uma lista estática (ver CSS).
 */
export default function TechMarquee({
	items,
	important = false,
	direction = "left",
	duration = 40,
	label,
	repeat = 1,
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

				const hold = () => {
					gsap.to(loop, { timeScale: 0, duration: 0.6, overwrite: true });
				};
				const release = () => {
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
			className="marquee-group flex shrink-0 items-stretch gap-3 md:gap-4 pr-3 md:pr-4"
			aria-hidden={copy || undefined}
		>
			{Array.from({ length: repeat }, (_, r) =>
				items.map((item) => (
					// Só a primeira passada da primeira volta é focável/anunciada
					<li key={`${item.logoName}-${r}`} aria-hidden={(!copy && r > 0) || undefined}>
						<LogoLink
							link={item.link}
							logoName={item.logoName}
							important={important}
							decorative={copy || r > 0}
						/>
					</li>
				))
			)}
		</ul>
	);

	return (
		<div
			ref={rootRef}
			role="region"
			aria-label={label}
			className="marquee relative w-full overflow-hidden py-1.5 md:py-2"
		>
			<div ref={trackRef} className="marquee-track flex w-max">
				{group(false)}
				{group(true)}
			</div>
		</div>
	);
}
