import { useEffect, useRef } from "react";
import useHeaderAnchorStore from "@/app/stores/headerAnchorStore";
import { ScrollTrigger } from "@/app/utils/gsap";

/** Seções registradas: âncora → elemento observado */
const sections = new Map<string, HTMLElement>();
let tracker: ScrollTrigger | null = null;

/**
 * A seção ativa é a que cruza a linha central da tela. Algumas se sobrepõem
 * de propósito (o "Sobre mim" sobe 100vh sobre o fim do hero; cenas fixas
 * empurram as vizinhas), então, se mais de uma cruza a linha, vale a que
 * começa mais abaixo e, no empate, a que vem depois na página. Decidido pela
 * posição (e não pela ordem de eventos), saltos rápidos pelo menu terminam
 * sempre na seção certa.
 */
function updateActive() {
	const center = window.innerHeight / 2;
	let best: { anchor: string; el: HTMLElement; top: number } | null = null;
	for (const [anchor, el] of sections) {
		const { top, bottom } = el.getBoundingClientRect();
		if (top > center || bottom <= center) continue;
		const later =
			best === null ||
			top > best.top + 0.5 ||
			(Math.abs(top - best.top) <= 0.5 &&
				(best.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
		if (later) best = { anchor, el, top };
	}
	if (best) useHeaderAnchorStore.getState().setActiveAnchor(best.anchor);
}

/**
 * Hook que liga uma seção ao link ativo do cabeçalho. Um único ScrollTrigger
 * (a página inteira) recalcula a seção ativa a cada mudança da rolagem,
 * inclusive a suavizada do ScrollSmoother.
 *
 * @param anchor - Nome da âncora (o `href` do link, sem `#`)
 * @returns `elementRef` - Referência que deve ser atribuída ao elemento raiz da seção
 */
export default function useHeaderAnchor(anchor: string) {
	const elementRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = elementRef.current;
		if (!el) return;
		sections.set(anchor, el);
		if (!tracker) {
			tracker = ScrollTrigger.create({
				start: 0,
				end: "max",
				onUpdate: updateActive,
				onRefresh: updateActive,
			});
		}
		updateActive();
		return () => {
			sections.delete(anchor);
			if (sections.size === 0 && tracker) {
				tracker.kill();
				tracker = null;
			}
		};
	}, [anchor]);

	return elementRef;
}
