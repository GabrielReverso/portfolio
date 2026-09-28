import { useEffect, useState } from "react";

/**
 * Hook que indica se o usuário pediu movimento reduzido no sistema
 * (`prefers-reduced-motion: reduce`) e acompanha mudanças dessa preferência.
 *
 * @returns `true` quando animações devem ser reduzidas ou desligadas
 */
export default function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReduced(query.matches);

		const onChange = (ev: MediaQueryListEvent) => setReduced(ev.matches);
		query.addEventListener("change", onChange);

		return () => query.removeEventListener("change", onChange);
	}, []);

	return reduced;
}
