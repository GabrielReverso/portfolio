"use client";

import { ReactNode } from "react";
import { gsap, ScrollSmoother, useGSAP } from "@/app/utils/gsap";

interface Props {
	children: ReactNode;
}

/** Altura do header fixo: âncoras param logo abaixo dele */
const HEADER_OFFSET = 80;

/**
 * Cria o ScrollSmoother. Fica como primeiro filho do conteúdo para que o
 * efeito rode ANTES dos efeitos das seções: o GSAP exige o smoother criado
 * antes dos ScrollTriggers das cenas.
 */
function SmootherInit() {
	useGSAP(() => {
		const mm = gsap.matchMedia();

		mm.add(
			"(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
			() => {
				const smoother = ScrollSmoother.create({
					wrapper: "#smooth-wrapper",
					content: "#smooth-content",
					smooth: 1.1,
					effects: false,
					smoothTouch: false,
				});

				// Links internos (#secao) passam pelo smoother, que conhece os pins.
				// Cliques já tratados por outro handler (ex.: o buraco de minhoca, que
				// chama preventDefault) ficam de fora: o React também escuta no
				// document, então stopPropagation não impediria este listener.
				const onClick = (ev: MouseEvent) => {
					if (ev.defaultPrevented) return;
					const link = (ev.target as HTMLElement).closest<HTMLAnchorElement>(
						'a[href^="#"]'
					);
					const hash = link?.getAttribute("href");
					if (!link || !hash || hash === "#") return;
					const target = document.querySelector(hash);
					if (!target) return;
					ev.preventDefault();
					smoother.scrollTo(target, true, `top ${HEADER_OFFSET}px`);
					history.replaceState(null, "", hash);
				};
				document.addEventListener("click", onClick);

				return () => {
					document.removeEventListener("click", onClick);
					smoother.kill();
				};
			}
		);

		return () => mm.revert();
	});

	return null;
}

/**
 * Rolagem suave "de filme" com o ScrollSmoother do GSAP, só no desktop e
 * sem preferência por movimento reduzido. Elementos fixos (header, céu,
 * dialogs) devem ficar fora deste componente.
 */
export default function SmoothScroll({ children }: Props) {
	return (
		<div id="smooth-wrapper">
			<div id="smooth-content">
				<SmootherInit />
				{children}
			</div>
		</div>
	);
}
