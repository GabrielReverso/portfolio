"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/app/utils/gsap";

/**
 * Linha fina de progresso da página logo abaixo do header, como a barra de
 * tempo de um vídeo: cresce da esquerda conforme a rolagem avança.
 */
export default function ScrollProgress() {
	const barRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		gsap.fromTo(
			barRef.current,
			{ scaleX: 0 },
			{
				scaleX: 1,
				ease: "none",
				scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
			}
		);
	});

	return (
		<div
			ref={barRef}
			aria-hidden="true"
			className="scroll-progress absolute left-0 bottom-0 h-[2px] w-full origin-left"
		/>
	);
}
