"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/app/utils/gsap";
import { space } from "@/app/utils/space";

interface Star {
	x: number;
	y: number;
	z: number;
	hue: string;
}

interface ShootingStar {
	x: number;
	y: number;
	progress: number;
	active: boolean;
}

const HERO_TOP = [15, 12, 41]; // #0f0c29
const HERO_MID = [48, 43, 99]; // #302b63
const HERO_BOTTOM = [36, 36, 62]; // #24243e
const DEEP = [2, 6, 23]; // #020617

const mix = (a: number[], b: number[], t: number) =>
	`rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

/**
 * Céu único do site: canvas fixo atrás de todo o conteúdo, com estrelas em
 * 3D projetadas em perspectiva. A "câmera" avança pelo espaço; quando o
 * `space.warp` sobe, as estrelas viram riscos de dobra espacial. O fundo
 * vai do gradiente índigo do hero ao espaço profundo conforme
 * `space.darkness`, e `space.converge` puxa as estrelas para o centro.
 * A velocidade da rolagem dá um empurrão na câmera em qualquer ponto da
 * página. Com movimento reduzido, o céu é desenhado uma vez, parado.
 */
export default function SpaceCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useGSAP(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;

		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)"
		).matches;

		let width = 0;
		let height = 0;
		let stars: Star[] = [];
		const pointer = { x: 0, y: 0 };
		const shooting: ShootingStar = { x: 0, y: 0, progress: 0, active: false };

		const spawn = (star: Star, far: boolean) => {
			star.x = gsap.utils.random(-1.6, 1.6);
			star.y = gsap.utils.random(-1.1, 1.1);
			star.z = far ? gsap.utils.random(0.85, 1) : gsap.utils.random(0.05, 1);
			star.hue = Math.random() < 0.18 ? "153,246,255" : "237,237,237";
		};

		const measure = () => {
			width = window.innerWidth;
			height = window.innerHeight;
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			const mobile = width < 1024;
			// Céu denso no hero; depois dele só uma parte é desenhada (ver draw)
			const count = Math.min(
				mobile ? 400 : 1000,
				Math.round((width * height) / (mobile ? 1700 : 1300))
			);
			stars = Array.from({ length: count }, () => {
				const s = { x: 0, y: 0, z: 0, hue: "" };
				spawn(s, false);
				return s;
			});
		};

		const project = (s: Star, z: number) => {
			const focal = Math.min(width, height) * 0.9;
			const pull = 1 - space.converge * 0.75;
			let dx = (s.x * pull * focal) / z;
			let dy = (s.y * pull * focal) / z;
			// Espiral do buraco de minhoca: gira em volta do centro, mais perto dele
			if (space.swirl > 0) {
				const angle = (space.swirl * 2.4) / (Math.hypot(dx, dy) / focal + 0.3);
				const cos = Math.cos(angle);
				const sin = Math.sin(angle);
				[dx, dy] = [dx * cos - dy * sin, dx * sin + dy * cos];
			}
			return {
				x: width / 2 + dx - pointer.x * 40 * (1 - z),
				y: height / 2 + dy - pointer.y * 28 * (1 - z),
			};
		};

		let last = 0;
		const draw = (time = 0) => {
			const dt = last ? Math.min(time - last, 0.05) : 0.016;
			last = time;

			// Fundo: gradiente do hero → espaço profundo
			const d = space.darkness;
			const bg = ctx.createLinearGradient(0, height, 0, 0);
			bg.addColorStop(0, mix(HERO_BOTTOM, DEEP, d));
			bg.addColorStop(0.5, mix(HERO_MID, DEEP, d));
			bg.addColorStop(1, mix(HERO_TOP, DEEP, d));
			ctx.fillStyle = bg;
			ctx.fillRect(0, 0, width, height);
			// Observatório: o céu inteiro escurece enquanto a lente observa
			if (space.observe > 0) {
				ctx.fillStyle = `rgba(0,0,0,${(space.observe * 0.45).toFixed(3)})`;
				ctx.fillRect(0, 0, width, height);
			}

			// Depois do hero (céu escuro) o empurrão da rolagem some: a dobra
			// espacial é exclusiva da abertura e o fundo recua para o conteúdo
			const warp = Math.min(space.warp + space.scrollBoost * (1 - d), 1.6);
			// Deriva lenta: as estrelas seguem vindo devagar em direção à tela
			const speed = reduceMotion ? 0 : 0.012 * (1 - d * 0.3) + warp * 0.55;
			// Calmaria pós-hero: só quando a dobra para (durante o hiperespaço o
			// céu fica com densidade e brilho cheios)
			const calmness = d * (1 - Math.min(space.warp, 1));
			// Brilho cai para ~65% no espaço profundo, e mais com o observatório
			const dim = (1 - calmness * 0.35) * (1 - space.observe * 0.6);

			// Depois do hero, só ~55% das estrelas aparecem: o fundo recua
			const visible = Math.round(stars.length * (1 - calmness * 0.45));
			stars.forEach((s, index) => {
				if (index >= visible) return;
				const prevZ = s.z;
				s.z -= speed * dt;
				if (s.z <= 0.03) {
					spawn(s, true);
					return;
				}
				const p = project(s, s.z);
				if (p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50) {
					spawn(s, true);
					return;
				}
				const depth = 1 - s.z;
				const alpha = gsap.utils.clamp(0.06, 1, depth * 1.2) * dim;
				ctx.strokeStyle = ctx.fillStyle = `rgba(${s.hue},${alpha})`;

				if (warp > 0.08) {
					// Dobra espacial: risco entre a posição anterior e a atual
					const tail = project(s, Math.min(prevZ + speed * 0.06 * (1 + warp * 6), 1));
					ctx.lineWidth = 0.6 + depth * 1.6;
					ctx.beginPath();
					ctx.moveTo(tail.x, tail.y);
					ctx.lineTo(p.x, p.y);
					ctx.stroke();
				} else {
					ctx.beginPath();
					ctx.arc(p.x, p.y, 0.3 + depth * 1.6, 0, Math.PI * 2);
					ctx.fill();
				}
			});

			if (shooting.active) {
				const angle = Math.PI * 0.2;
				const len = 140;
				const hx = shooting.x + Math.cos(angle) * 520 * shooting.progress;
				const hy = shooting.y + Math.sin(angle) * 520 * shooting.progress;
				const fade = Math.sin(shooting.progress * Math.PI) * (1 - d * 0.6) * (1 - space.observe);
				const g = ctx.createLinearGradient(
					hx - Math.cos(angle) * len,
					hy - Math.sin(angle) * len,
					hx,
					hy
				);
				g.addColorStop(0, "rgba(153,246,255,0)");
				g.addColorStop(1, `rgba(237,237,237,${0.9 * fade})`);
				ctx.strokeStyle = g;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(hx - Math.cos(angle) * len, hy - Math.sin(angle) * len);
				ctx.lineTo(hx, hy);
				ctx.stroke();
			}
		};

		// Movimento reduzido: céu escuro e parado (o hero tem gradiente próprio no CSS)
		if (reduceMotion) space.darkness = 1;

		measure();
		draw();

		const onResize = () => {
			measure();
			if (reduceMotion) draw();
		};
		window.addEventListener("resize", onResize);

		if (reduceMotion) {
			return () => window.removeEventListener("resize", onResize);
		}

		gsap.ticker.add(draw);

		// A velocidade da rolagem empurra a câmera (só no hero, ver draw).
		// Suavizado: o céu persegue a velocidade em vez de saltar para ela, com
		// teto baixo; um toque rápido e curto na roda gera só um empurrão leve.
		// Debounce: a volta à calma começa quando a rolagem para.
		const toBoost = gsap.quickTo(space, "scrollBoost", {
			duration: 0.9,
			ease: "power2.out",
		});
		let calm: gsap.core.Tween | null = null;
		const velocity = ScrollTrigger.create({
			start: 0,
			end: "max",
			onUpdate: (self) => {
				const target = gsap.utils.clamp(0, 0.4, Math.abs(self.getVelocity()) / 9000);
				if (target > space.scrollBoost) toBoost(target);
				calm?.kill();
				calm = gsap.delayedCall(0.18, () => toBoost(0));
			},
		});

		// Parallax pelo cursor (só com mouse)
		const toX = gsap.quickTo(pointer, "x", { duration: 1.4, ease: "power3" });
		const toY = gsap.quickTo(pointer, "y", { duration: 1.4, ease: "power3" });
		const onPointerMove = (ev: PointerEvent) => {
			if (ev.pointerType !== "mouse") return;
			toX(ev.clientX / width - 0.5);
			toY(ev.clientY / height - 0.5);
		};
		window.addEventListener("pointermove", onPointerMove);

		// Estrela cadente ocasional
		let alive = true;
		const launch = () => {
			if (!alive) return;
			shooting.x = gsap.utils.random(width * 0.05, width * 0.6);
			shooting.y = gsap.utils.random(0, height * 0.35);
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

		// Entrada: o céu acende
		gsap.fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6, ease: "power2.out" });

		return () => {
			alive = false;
			calm?.kill();
			gsap.ticker.remove(draw);
			velocity.kill();
			window.removeEventListener("resize", onResize);
			window.removeEventListener("pointermove", onPointerMove);
		};
	});

	return (
		<canvas
			ref={canvasRef}
			aria-hidden="true"
			className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
		/>
	);
}
