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
 * 1. Mergulho: as estrelas giram em espiral para o centro, o disco do buraco
 *    negro acelera (`space.swirl`) e a escuridão se expande a partir dele
 *    até cobrir a tela.
 * 2. Túnel: no escuro, anéis finos passam em direção à câmera; a espiral se
 *    desfaz, a dobra espacial acende e, no meio do túnel, a página salta
 *    para o topo (a cena do hero rebobina no escuro).
 * 3. Saída: a escuridão se abre do centro para fora, com os anéis se
 *    dissolvendo, revelando o hero no meio do hiperespaço; a dobra desacelera
 *    até 0, o mesmo valor da cena do hero em repouso no topo.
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
			// 1. Mergulho: espiral, disco acelerado e o escuro saindo do buraco negro
			.to(space, { converge: 1, singularity: 1, swirl: 1, duration: 1.1, ease: "power2.in", overwrite: "auto" }, 0)
			.fromTo(veil, { "--r": "0px" }, { "--r": "160vmax", duration: 1.1, ease: "power3.in" }, 0)
			// 2. Túnel, no escuro: anéis vindo na direção da câmera
			.fromTo(veil, { "--rings": 0 }, { "--rings": 1, duration: 0.2, ease: "none" }, 1.1)
			.fromTo(veil, { "--ring-scale": 1 }, { "--ring-scale": 3, duration: 0.6, ease: "power1.in" }, 1.1)
			.to(space, { swirl: 0, duration: 0.3, ease: "power1.out" }, 1.1)
			// O hero chega em dobra
			.to(space, { warp: 1, duration: 0.25, ease: "power1.in" }, 1.1)
			.add(jumpToTop, 1.4)
			// 3. Saída: o escuro se abre do centro da tela, os anéis se dissolvem
			.set(veil, { "--x": "50vw", "--y": "50vh", "--hole": "0px", "--r": "160vmax" }, 1.7)
			.add(() => veil.classList.add("wormhole-veil--opening"), 1.7)
			.to(veil, { "--hole": "160vmax", duration: 1.4, ease: "power2.out" }, 1.7)
			.to(veil, { "--rings": 0, duration: 0.6, ease: "power1.out" }, 1.7)
			// A dobra desacelera depois do salto: o hero já rebobinou no escuro e
			// está em repouso (warp 0), então a travessia termina no mesmo valor
			.to(space, { warp: 0, duration: 1.6, ease: "power2.inOut" }, 1.75);
	};

	return (
		<a href="#home" onClick={onClick} className={className}>
			{children}
		</a>
	);
}
