"use client";

import { useEffect, useRef, useState } from "react";
import ServicePlanet from "../planet/ServicePlanet";
import type { Service } from "../planet/services";
import { gsap } from "@/app/utils/gsap";
import useReducedMotion from "@/app/utils/hooks/UseReducedMotion";
import {
	homeDive,
	Orbit,
	ORBITS,
	orbitPosition,
	orbitTransform,
	SYSTEM_CENTER as C,
	SYSTEM_VIEW,
} from "./orbits";

interface Props {
	services: Service[];
	className?: string;
}

/** Cores (luz → sombra) de cada tipo de planeta, na paleta do site */
const KIND_COLORS: Record<Exclude<Orbit["kind"], "home">, [string, string, string]> = {
	rock: ["#fecdd3", "#be185d", "#1e1b4b"],
	gas: ["#ddd6fe", "#7c3aed", "#1e1b4b"],
	ice: ["#cffafe", "#0891b2", "#0c4a6e"],
};

/** Raio do corpo da estrela, no viewBox */
const STAR_R = 20;
/** Raios da coroa: comprimentos e larguras alternados, ângulos regulares com leve desvio */
const CORONA = Array.from({ length: 14 }, (_, i) => ({
	angle: i * (360 / 14) + (i % 3) * 4,
	length: i % 2 === 0 ? 56 : 32,
	width: i % 2 === 0 ? 4 : 3,
}));

/** Escala pela profundidade: na frente da estrela, maior */
const depthScale = (depth: number) => 0.78 + 0.22 * depth;
const smoothstep = (a: number, b: number, v: number) => {
	const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const easeInOut = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2);

/** Chave da estrela na ordem de desenho, entre os planetas */
const STAR = "star";

/**
 * Ordem de desenho, do mais distante ao mais próximo de quem olha: planetas
 * pela profundidade e a estrela em 0 (quem tem profundidade ≥ 0 vem na frente).
 */
function layerOrder(depths: Record<string, number>) {
	return [...ORBITS.map((o) => o.id), STAR].sort(
		(a, b) => (a === STAR ? -1e-9 : depths[a]) - (b === STAR ? -1e-9 : depths[b])
	);
}

function placement(o: Orbit, t: number) {
	const p = orbitPosition(o, t);
	return { ...p, transform: `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${depthScale(p.depth).toFixed(3)})` };
}

/**
 * Sistema inventado do "Sobre mim": uma estrela e quatro planetas em órbitas
 * inclinadas, em perspectiva. Planetas passam atrás e na frente da estrela,
 * crescem quando estão mais perto de quem olha e são iluminados pelo lado da
 * estrela. Um deles é o planeta índigo com anel de "O que eu faço".
 *
 * Mergulho (desktop): a cena do "Sobre mim" anima `homeDive.progress`; aqui,
 * a cada quadro, o planeta "home" é levado até o lugar e o tamanho que o
 * planeta de Serviços (`[data-dive-target]`) ocupa quando a cena dele está
 * fixa, enquanto o resto do sistema some. Ao terminar, ele fica parado na
 * tela até `homeDive.fade` trocá-lo pelo planeta de Serviços.
 *
 * Com movimento reduzido, o sistema fica parado, completo.
 */
export default function HomeSystem({ services, className = "" }: Props) {
	const rootRef = useRef<HTMLDivElement>(null);
	const svgRef = useRef<SVGSVGElement>(null);
	const reducedMotion = useReducedMotion();
	const initial = ORBITS.map((o) => placement(o, 0));
	// Quem passa na frente de quem: muda só quando dois corpos se cruzam, então
	// o React redesenha raramente; posição e escala vão direto no DOM a cada quadro
	const [layers, setLayers] = useState<string[]>(() =>
		layerOrder(Object.fromEntries(ORBITS.map((o, i) => [o.id, initial[i].depth])))
	);
	const layersRef = useRef(layers.join());
	// Última posição calculada: quando a ordem muda e o React redesenha, o
	// planeta continua no lugar certo, sem piscar na posição inicial
	const latest = useRef<Record<string, string>>({});

	useEffect(() => {
		const root = rootRef.current;
		const svg = svgRef.current;
		if (!root || !svg || reducedMotion) return;

		let t = 0;
		let visible = false;
		let transformed = false;

		const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
			rootMargin: "20% 0px",
		});
		observer.observe(root);

		const tick = (_time: number, deltaTime: number) => {
			const diving = homeDive.progress > 0.0001;
			// Durante a troca o planeta fica parado na tela, mesmo com a seção já fora dela
			if (!visible && !(diving && homeDive.fade < 0.999)) return;

			const e = easeInOut(Math.min(1, homeDive.progress));
			// As órbitas desaceleram até parar durante o mergulho
			t += (Math.min(deltaTime, 50) / 1000) * (1 - e);

			// Coroa: gira devagar e "respira"
			const coronaAngle = (performance.now() / 1000) * 3;
			const breath = 1 + 0.04 * Math.sin(performance.now() / 1400);
			svg.querySelector("[data-corona]")?.setAttribute(
				"transform",
				`rotate(${coronaAngle.toFixed(2)}) scale(${breath.toFixed(3)})`
			);

			const rest = 1 - smoothstep(0.1, 0.5, e);
			svg.querySelectorAll<SVGElement>("[data-rest]").forEach((el) => el.setAttribute("opacity", rest.toFixed(3)));

			let home = { x: C, y: C, depth: 0 };
			const depths: Record<string, number> = {};
			ORBITS.forEach((o) => {
				const p = placement(o, t);
				if (o.kind === "home") home = p;
				latest.current[o.id] = p.transform;
				svg.querySelector(`[data-orbit-planet="${o.id}"]`)?.setAttribute("transform", p.transform);
				// Luz vindo da estrela: o ponto claro do gradiente aponta para o centro
				const light = svg.querySelector(`#home-light-${o.id}`);
				if (light) {
					const dx = C - p.x;
					const dy = C - p.y;
					const len = Math.hypot(dx, dy) || 1;
					light.setAttribute("fx", `${(50 + (dx / len) * 28).toFixed(1)}%`);
					light.setAttribute("fy", `${(50 + (dy / len) * 28).toFixed(1)}%`);
				}
				depths[o.id] = p.depth;
			});
			const order = layerOrder(depths);
			if (order.join() !== layersRef.current) {
				layersRef.current = order.join();
				setLayers(order);
			}

			if (diving) {
				const target = document.querySelector<HTMLElement>("[data-dive-target]");
				const stage = target?.closest<HTMLElement>("[data-dive-stage]");
				if (!target || !stage) return;
				// Leituras primeiro, escrita no fim (sem forçar layout no meio)
				const box = root.getBoundingClientRect();
				const tr = target.getBoundingClientRect();
				const sr = stage.getBoundingClientRect();
				const k = box.width / SYSTEM_VIEW;
				const homeOrbit = ORBITS.find((o) => o.kind === "home");
				const homeWidth = (homeOrbit?.size ?? 1) * depthScale(home.depth) * k;
				// Onde o planeta de Serviços fica com a cena dele fixa (palco no topo)
				const tx = tr.left + tr.width / 2;
				const ty = tr.top - sr.top + tr.height / 2;
				const scale = (tr.width / homeWidth) ** e;
				const px = box.left + home.x * k;
				const py = box.top + home.y * k;
				const qx = px + (tx - px) * e;
				const qy = py + (ty - py) * e;
				svg.style.transformOrigin = "0 0";
				svg.style.transform = `translate(${qx - box.left - scale * home.x * k}px, ${qy - box.top - scale * home.y * k}px) scale(${scale})`;
				svg.style.opacity = (1 - homeDive.fade).toFixed(3);
				transformed = true;
			} else if (transformed) {
				svg.style.transform = "";
				svg.style.opacity = "";
				transformed = false;
			}
		};

		gsap.ticker.add(tick);
		return () => {
			gsap.ticker.remove(tick);
			observer.disconnect();
			svg.style.transform = "";
			svg.style.opacity = "";
		};
	}, [reducedMotion]);

	const planet = (o: Orbit, i: number) => (
		<g key={o.id} data-orbit-planet={o.id} transform={latest.current[o.id] ?? initial[i].transform}>
			{o.kind === "home" ? (
				<ServicePlanet services={services} idPrefix="home" stations={false} size={o.size} />
			) : (
				<g data-rest="">
					<circle r={o.size * 2.2} fill={`url(#home-glow-${o.kind})`} />
					<circle r={o.size} fill={`url(#home-light-${o.id})`} />
				</g>
			)}
		</g>
	);

	// Estrela: halo largo, coroa de raios suaves (gira e respira devagar),
	// brilho próximo e o corpo, uma esfera de luz com borda definida
	const star = (
		<g key={STAR} data-rest="">
			<circle cx={C} cy={C} r="130" fill="url(#home-star-halo)" />
			<g transform={`translate(${C} ${C})`}>
				<g data-corona="">
					{CORONA.map((ray, i) => (
						<ellipse
							key={i}
							cx="0"
							cy={-STAR_R - ray.length / 2 + 6}
							rx={ray.width}
							ry={ray.length / 2}
							fill="url(#home-corona-ray)"
							transform={`rotate(${ray.angle})`}
						/>
					))}
				</g>
				<circle r={STAR_R * 1.6} fill="url(#home-star-glow)" />
				<circle r={STAR_R} fill="url(#home-star-body)" />
				<circle r={STAR_R} fill="none" stroke="#cffafe" strokeOpacity="0.3" />
			</g>
		</g>
	);

	return (
		<div ref={rootRef} aria-hidden="true" className={`home-system relative aspect-square w-full ${className}`}>
			<svg
				ref={svgRef}
				viewBox={`0 0 ${SYSTEM_VIEW} ${SYSTEM_VIEW}`}
				className="absolute inset-0 size-full overflow-visible"
			>
				<defs>
					<radialGradient id="home-star-halo">
						<stop offset="0" stopColor="#a5f3fc" stopOpacity="0.2" />
						<stop offset="0.35" stopColor="#8b5cf6" stopOpacity="0.08" />
						<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
					</radialGradient>
					{/* Raio da coroa: mais claro junto da estrela, sumindo para fora */}
					<linearGradient id="home-corona-ray" x1="0" x2="0" y1="1" y2="0">
						<stop offset="0" stopColor="#cffafe" stopOpacity="0.3" />
						<stop offset="0.45" stopColor="#67e8f9" stopOpacity="0.09" />
						<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
					</linearGradient>
					{/* Corpo da estrela: núcleo branco, fotosfera ciano, borda violeta */}
					<radialGradient id="home-star-body" cx="50%" cy="50%" r="50%" fx="42%" fy="40%">
						<stop offset="0" stopColor="#f0fdff" />
						<stop offset="0.22" stopColor="#cffafe" />
						<stop offset="0.62" stopColor="#22d3ee" />
						<stop offset="1" stopColor="#7c3aed" />
					</radialGradient>
					<radialGradient id="home-star-glow">
						<stop offset="0.4" stopColor="#a5f3fc" stopOpacity="0.2" />
						<stop offset="1" stopColor="#a5f3fc" stopOpacity="0" />
					</radialGradient>
					{ORBITS.filter((o) => o.kind !== "home").map((o) => {
						const [lit, mid, dark] = KIND_COLORS[o.kind as keyof typeof KIND_COLORS];
						return (
							<g key={o.id}>
								<radialGradient id={`home-light-${o.id}`} cx="50%" cy="50%" r="60%" fx="35%" fy="35%">
									<stop offset="0" stopColor={lit} />
									<stop offset="0.45" stopColor={mid} />
									<stop offset="1" stopColor={dark} />
								</radialGradient>
								<radialGradient id={`home-glow-${o.kind}`}>
									<stop offset="0.4" stopColor={mid} stopOpacity="0.25" />
									<stop offset="1" stopColor={mid} stopOpacity="0" />
								</radialGradient>
							</g>
						);
					})}
				</defs>

				{/* Órbitas */}
				<g data-rest="" transform={orbitTransform()} fill="none" stroke="#ffffff" strokeOpacity="0.1">
					{ORBITS.map((o) => (
						<ellipse key={o.id} cx={C} cy={C} rx={o.rx} ry={o.rx * o.tilt} />
					))}
				</g>

				{/* Planetas e estrela, do mais distante ao mais próximo */}
				{layers.map((id) => {
					const i = ORBITS.findIndex((o) => o.id === id);
					return i >= 0 ? planet(ORBITS[i], i) : star;
				})}
			</svg>
		</div>
	);
}
