"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";

interface Star {
	x: number;
	y: number;
	r: number;
	depth: number;
	phase: number;
	speed: number;
}

interface ShootingStar {
	x: number;
	y: number;
	length: number;
	progress: number;
	active: boolean;
}

/**
 * Céu estrelado em canvas que preenche o elemento pai (que deve ser
 * `relative`). As estrelas cintilam, se deslocam em camadas conforme o
 * cursor e, de tempos em tempos, uma estrela cadente cruza o céu.
 * Com `prefers-reduced-motion` o céu é desenhado uma única vez, parado.
 */
export default function StarField() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useGSAP(() => {
		const canvas = canvasRef.current;
		const parent = canvas?.parentElement;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !parent || !ctx) return;

		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)"
		).matches;

		let width = 0;
		let height = 0;
		let stars: Star[] = [];
		const pointer = { x: 0, y: 0 };
		const shooting: ShootingStar = {
			x: 0,
			y: 0,
			length: 0,
			progress: 0,
			active: false,
		};

		const measure = () => {
			width = parent.clientWidth;
			height = parent.clientHeight;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			// Densidade proporcional à área; menos estrelas em telas pequenas
			const count = Math.min(260, Math.round((width * height) / 5200));
			stars = Array.from({ length: count }, () => {
				const depth = gsap.utils.random(0.15, 1);
				return {
					x: gsap.utils.random(0, width),
					y: gsap.utils.random(0, height),
					r: gsap.utils.mapRange(0.15, 1, 0.4, 1.8, depth),
					depth,
					phase: gsap.utils.random(0, Math.PI * 2),
					speed: gsap.utils.random(0.5, 1.6),
				};
			});
		};

		const draw = (time = 0) => {
			ctx.clearRect(0, 0, width, height);

			stars.forEach((s) => {
				const twinkle = reduceMotion
					? 0
					: Math.sin(time * s.speed + s.phase) * 0.35;
				const x = s.x - pointer.x * 36 * s.depth;
				const y = s.y - pointer.y * 24 * s.depth;
				ctx.globalAlpha = gsap.utils.clamp(
					0.08,
					1,
					0.35 + s.depth * 0.4 + twinkle
				);
				ctx.fillStyle = s.depth > 0.85 ? "#99f6ff" : "#ededed";
				ctx.beginPath();
				ctx.arc(x, y, s.r, 0, Math.PI * 2);
				ctx.fill();
			});

			if (shooting.active) {
				const angle = Math.PI * 0.2;
				const headX = shooting.x + Math.cos(angle) * shooting.length * shooting.progress * 4;
				const headY = shooting.y + Math.sin(angle) * shooting.length * shooting.progress * 4;
				const tailX = headX - Math.cos(angle) * shooting.length;
				const tailY = headY - Math.sin(angle) * shooting.length;
				const fade = Math.sin(shooting.progress * Math.PI);
				const gradient = ctx.createLinearGradient(tailX, tailY, headX, headY);
				gradient.addColorStop(0, "rgba(153, 246, 255, 0)");
				gradient.addColorStop(1, `rgba(237, 237, 237, ${0.9 * fade})`);
				ctx.globalAlpha = 1;
				ctx.strokeStyle = gradient;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(tailX, tailY);
				ctx.lineTo(headX, headY);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
		};

		measure();
		draw();

		const resizeObserver = new ResizeObserver(() => {
			measure();
			draw();
		});
		resizeObserver.observe(parent);

		if (reduceMotion) {
			return () => resizeObserver.disconnect();
		}

		const tick = (time: number) => draw(time);

		// Pausa o desenho quando o céu sai da tela
		ScrollTrigger.create({
			trigger: parent,
			start: "top bottom",
			end: "bottom top",
			onToggle: (self) => {
				if (self.isActive) gsap.ticker.add(tick);
				else gsap.ticker.remove(tick);
			},
		});

		// Parallax por camadas seguindo o cursor (só em dispositivos com mouse)
		const toX = gsap.quickTo(pointer, "x", { duration: 1.4, ease: "power3" });
		const toY = gsap.quickTo(pointer, "y", { duration: 1.4, ease: "power3" });
		const onPointerMove = (ev: PointerEvent) => {
			if (ev.pointerType !== "mouse") return;
			const rect = parent.getBoundingClientRect();
			toX((ev.clientX - rect.left) / rect.width - 0.5);
			toY((ev.clientY - rect.top) / rect.height - 0.5);
		};
		parent.addEventListener("pointermove", onPointerMove);

		// Estrela cadente ocasional
		let alive = true;
		const launch = () => {
			if (!alive) return;
			shooting.x = gsap.utils.random(width * 0.05, width * 0.6);
			shooting.y = gsap.utils.random(0, height * 0.35);
			shooting.length = gsap.utils.random(90, 160);
			shooting.active = true;
			gsap.fromTo(
				shooting,
				{ progress: 0 },
				{
					progress: 1,
					duration: 1.1,
					ease: "power2.in",
					onComplete: () => {
						shooting.active = false;
						gsap.delayedCall(gsap.utils.random(6, 11), launch);
					},
				}
			);
		};
		gsap.delayedCall(3.5, launch);

		// Entrada: o céu "acende"
		gsap.to(canvas, { autoAlpha: 1, duration: 1.8, ease: "power2.out" });

		return () => {
			alive = false;
			gsap.ticker.remove(tick);
			resizeObserver.disconnect();
			parent.removeEventListener("pointermove", onPointerMove);
		};
	});

	return (
		<canvas
			ref={canvasRef}
			aria-hidden="true"
			className="star-field pointer-events-none absolute inset-0 h-full w-full"
		/>
	);
}
