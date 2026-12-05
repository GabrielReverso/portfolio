"use client";

import { MouseEvent, ReactNode, useRef } from "react";
import { gsap, ScrollSmoother, ScrollTrigger } from "@/app/utils/gsap";
import { space } from "@/app/utils/space";

interface Props {
	children: ReactNode;
	className?: string;
	/** Seletor do buraco negro de onde o mergulho parte (centro do círculo) */
	originSelector?: string;
}

/**
 * "Voltar ao início" como buraco de minhoca. É um `<a href="#home">` real:
 * sem JS ou com movimento reduzido, é só a âncora. Com movimento, o clique
 * vira uma travessia em três tempos:
 *
 * 1. Mergulho: as estrelas são puxadas para o centro e a escuridão se expande
 *    a partir do buraco negro até cobrir a tela.
 * 2. Travessia: no escuro, a página salta para o topo. As cenas em `scrub`
 *    alcançam a nova posição com atraso, então o hero rebobina a própria
 *    cena: a dobra espacial acende e desacelera de novo.
 * 3. Saída: a escuridão se abre do centro para fora, revelando o hero no
 *    meio do hiperespaço, que assenta sozinho.
 *
 * A camada escura é criada no `<body>` (fora do ScrollSmoother, cujo
 * transform quebraria o `position: fixed`) e removida ao fim.
 */
export default function WormholeLink({
	children,
	className = "",
	originSelector = ".contact-hole",
}: Props) {
	const travelling = useRef(false);

	const onClick = (ev: MouseEvent<HTMLAnchorElement>) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		// Impede o salto nativo; o atalho de âncoras do SmoothScroll ignora
		// cliques com defaultPrevented, então nada rola antes do mergulho
		ev.preventDefault();
		if (travelling.current) return;
		travelling.current = true;

		// O mergulho parte do buraco negro quando ele está na tela; senão (no
		// celular ele fica acima do texto), parte do próprio link clicado
		const hole = document.querySelector(originSelector)?.getBoundingClientRect();
		const holeX = hole ? hole.left + hole.width / 2 : -1;
		const holeY = hole ? hole.top + hole.height / 2 : -1;
		const holeVisible =
			holeX >= 0 && holeX <= window.innerWidth && holeY >= 0 && holeY <= window.innerHeight;
		const link = ev.currentTarget.getBoundingClientRect();
		const x = holeVisible ? holeX : link.left + link.width / 2;
		const y = holeVisible ? holeY : link.top + link.height / 2;

		const veil = document.createElement("div");
		veil.setAttribute("aria-hidden", "true");
		veil.className = "wormhole-veil";
		veil.style.setProperty("--x", `${x}px`);
		veil.style.setProperty("--y", `${y}px`);
		document.body.appendChild(veil);

		const jumpToTop = () => {
			const smoother = ScrollSmoother.get();
			if (smoother) smoother.scrollTo(0, false);
			else window.scrollTo({ top: 0, behavior: "instant" });
			ScrollTrigger.update();
			history.replaceState(null, "", "#home");
		};

		gsap.timeline({
			onComplete: () => {
				veil.remove();
				travelling.current = false;
				// O foco acompanha o salto (teclado e leitores de tela)
				document.getElementById("home")?.focus({ preventScroll: true });
			},
		})
			// 1. Mergulho
			.to(space, { converge: 1, singularity: 1, duration: 0.9, ease: "power2.in", overwrite: "auto" }, 0)
			.fromTo(veil, { "--r": "0px" }, { "--r": "160vmax", duration: 0.9, ease: "power3.in" }, 0)
			// 2. Travessia, no escuro
			.add(jumpToTop)
			.to({}, { duration: 0.25 })
			// 3. Saída: o escuro se abre do centro da tela
			.set(veil, { "--x": "50vw", "--y": "50vh", "--hole": "0px", "--r": "160vmax" })
			.add(() => veil.classList.add("wormhole-veil--opening"))
			.to(veil, { "--hole": "160vmax", duration: 1.4, ease: "power2.out" });
	};

	return (
		<a href="#home" onClick={onClick} className={className}>
			{children}
		</a>
	);
}
