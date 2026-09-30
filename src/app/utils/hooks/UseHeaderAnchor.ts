import { useEffect } from "react";
import useHeaderAnchorStore from "@/app/stores/headerAnchorStore";
import useIsVisible from "./UseIsVisible";

/**
 * Observa só a linha central da tela: a seção ativa é a que a cruza, e como
 * as seções são contíguas há sempre uma só. Constante de módulo para o
 * observer não ser recriado a cada render.
 */
const CENTER_LINE: IntersectionObserverInit = {
	rootMargin: "-50% 0px -50% 0px",
	threshold: 0,
};

/**
 * Hook personalizado que define a âncora ativa no cabeçalho: a seção que
 * cruza o centro da tela.
 *
 * @param anchor - Nome da âncora a ser ativada
 * @param options - Opções do IntersectionObserver (padrão: linha central)
 * @returns `elementRef` - Referência que deve ser atribuída ao elemento observado
 */
export default function useHeaderAnchor(
	anchor: string,
	options: IntersectionObserverInit = CENTER_LINE
) {
	// Observa a visibilidade do elemento na viewport
	const [elementRef, isVisible] = useIsVisible(options);

	// Função para atualizar a âncora ativa na store
	const setAnchor = useHeaderAnchorStore((s) => s.setActiveAnchor);

	useEffect(() => {
		// Quando o elemento estiver visível, define a âncora como ativa
		if (isVisible) {
			setAnchor(anchor);
		}
	}, [isVisible]);

	// Retorna a referência que será usada no elemento DOM
	return elementRef;
}
