"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import useReducedMotion from "@/app/utils/hooks/UseReducedMotion";

// O código WebGL só é baixado quando o visitante se aproxima do fim da página
const BlackHoleCanvas = dynamic(() => import("./BlackHoleCanvas"), { ssr: false });

interface Props {
	className?: string;
}

/**
 * Buraco negro do fim da jornada (seção Contato). Sempre começa com uma
 * ilustração estática em SVG, que é o que aparece sem JS, com movimento
 * reduzido ou quando o WebGL falha. Ao chegar perto, carrega o
 * `BlackHoleCanvas` (lente gravitacional animada); quando ele desenha o
 * primeiro quadro, a ilustração sai e o canvas entra no lugar.
 */
export default function BlackHole({ className = "" }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const reducedMotion = useReducedMotion();
	const [near, setNear] = useState(false);
	const [live, setLive] = useState(false);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		const root = rootRef.current;
		if (!root || near) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setNear(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "100% 0px" }
		);
		observer.observe(root);
		return () => observer.disconnect();
	}, [near]);

	const onReady = useCallback(() => setLive(true), []);
	const onFail = useCallback(() => {
		setLive(false);
		setFailed(true);
	}, []);

	const animated = near && !reducedMotion && !failed;

	return (
		<div ref={rootRef} aria-hidden="true" className={`relative aspect-square ${className}`}>
			<svg
				viewBox="-200 -200 400 400"
				className={`absolute inset-0 size-full transition-opacity duration-700 ${
					live && animated ? "opacity-0" : "opacity-100"
				}`}
			>
				<defs>
					<radialGradient id="bh-halo">
						<stop offset="0.25" stopColor="#8b5cf6" stopOpacity="0.35" />
						<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
					</radialGradient>
					<linearGradient id="bh-disk" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0" stopColor="#ecfeff" />
						<stop offset="0.35" stopColor="#67e8f9" />
						<stop offset="0.75" stopColor="#8b5cf6" />
						<stop offset="1" stopColor="#4c1d95" stopOpacity="0.4" />
					</linearGradient>
				</defs>
				<g transform="rotate(11.5)">
					<circle r="150" fill="url(#bh-halo)" />
					{/* Lado de trás do disco, curvado por cima do horizonte */}
					<path d="M-65 0 A65 65 0 0 1 65 0" fill="none" stroke="url(#bh-disk)" strokeWidth="6" strokeOpacity="0.6" />
					{/* Metade distante do disco */}
					<path d="M-155 0 A155 31 0 0 1 155 0" fill="none" stroke="url(#bh-disk)" strokeWidth="8" strokeOpacity="0.35" />
					<circle r="50" fill="#000" />
					<circle r="51" fill="none" stroke="#ecfeff" strokeWidth="1.5" strokeOpacity="0.9" />
					{/* Metade próxima do disco, por cima do horizonte */}
					<path d="M-155 0 A155 31 0 0 0 155 0" fill="none" stroke="url(#bh-disk)" strokeWidth="9" strokeOpacity="0.85" />
				</g>
			</svg>
			{animated && <BlackHoleCanvas onReady={onReady} onFail={onFail} />}
		</div>
	);
}
