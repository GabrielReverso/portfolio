import { Service } from "./services";

interface Props {
	services: Service[];
	className?: string;
}

/** Centro e raio do planeta no viewBox 500×500 */
const C = 250;
const R = 180;
/** Graus de longitude entre uma estação e a próxima */
export const PLANET_STOP_ANGLE = 90;
/** Latitude das estações: um pouco acima do equador, para caírem no centro visível */
const BEACON_LAT = 13;

const DEG = Math.PI / 180;
/** Quem olha está um pouco acima do equador (o mesmo ângulo que achata o anel) */
const VIEW_TILT = 13 * DEG;
/** Eixo inclinado como o anel (rotate(-16) no SVG) */
const ROLL = 16 * DEG;

interface Projected {
	x: number;
	y: number;
	/** > 0: de frente para quem olha; < 0: do outro lado do planeta */
	z: number;
}

/** Projeção ortográfica de um ponto (graus) do planeta girado `rot` graus */
function project(lon: number, lat: number, rot: number): Projected {
	const lambda = (lon - rot) * DEG;
	const phi = lat * DEG;
	const x = Math.cos(phi) * Math.sin(lambda);
	const y = Math.sin(phi);
	const z = Math.cos(phi) * Math.cos(lambda);
	const y2 = y * Math.cos(VIEW_TILT) - z * Math.sin(VIEW_TILT);
	const z2 = y * Math.sin(VIEW_TILT) + z * Math.cos(VIEW_TILT);
	const sx = x * Math.cos(ROLL) - y2 * Math.sin(ROLL);
	const sy = x * Math.sin(ROLL) + y2 * Math.cos(ROLL);
	return { x: C + R * sx, y: C - R * sy, z: z2 };
}

const f = (n: number) => n.toFixed(1);

/**
 * Contorno fechado e suave (quadráticas pelos pontos médios) de um polígono
 * na esfera. Pontos do lado de trás são empurrados para a borda, então um
 * continente que está "virando" fica espremido contra o horizonte.
 */
function closedPath(points: [number, number][], rot: number) {
	const projected = points.map(([lon, lat]) => project(lon, lat, rot));
	if (projected.every((p) => p.z <= 0)) return "";
	const flat = projected.map((p) => {
		if (p.z > 0) return [p.x, p.y];
		const dx = p.x - C;
		const dy = p.y - C;
		const k = R / (Math.hypot(dx, dy) || 1);
		return [C + dx * k, C + dy * k];
	});
	const n = flat.length;
	const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	const start = mid(flat[n - 1], flat[0]);
	let d = `M${f(start[0])} ${f(start[1])}`;
	flat.forEach((p, i) => {
		const m = mid(p, flat[(i + 1) % n]);
		d += ` Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
	});
	return `${d}Z`;
}

/** Linha aberta na esfera, desenhada só nos trechos visíveis */
function openPath(points: [number, number][], rot: number) {
	let d = "";
	let drawing = false;
	points.forEach(([lon, lat]) => {
		const p = project(lon, lat, rot);
		if (p.z > 0) {
			d += `${drawing ? "L" : "M"}${f(p.x)} ${f(p.y)}`;
			drawing = true;
		} else drawing = false;
	});
	return d;
}

/**
 * Contorno orgânico de um "continente" em longitude/latitude: círculo
 * deformado por harmônicos. Determinístico, para o SVG ser igual no
 * servidor e no cliente.
 */
function blob(lon: number, lat: number, r: number, a: number, b: number, scale = 1): [number, number][] {
	return Array.from({ length: 20 }, (_, i) => {
		const t = (i / 20) * Math.PI * 2;
		const k = (1 + 0.24 * Math.sin(3 * t + a) + 0.12 * Math.sin(5 * t + b)) * scale;
		return [lon + (Math.cos(t) * r * k * 1.3) / Math.cos(lat * DEG), lat + Math.sin(t) * r * k * 0.8];
	});
}

/** [longitude, latitude, raio, fase a, fase b] */
const CONTINENTS = [
	[30, 32, 15, 0.4, 1.1],
	[58, -22, 19, 2.1, 0.3],
	[112, 38, 12, 1.3, 2.4],
	[140, -18, 17, 0.9, 1.7],
	[200, 30, 13, 2.8, 0.6],
	[228, -12, 20, 1.6, 2.9],
	[300, 36, 14, 0.2, 1.4],
	[318, -30, 13, 2.5, 0.9],
	[350, -4, 12, 1.1, 2.2],
	[170, 58, 10, 2.9, 1.5],
	[262, -48, 11, 1.9, 2.6],
	[80, 62, 9, 0.7, 0.2],
].map(([lon, lat, r, a, b]) => ({ outer: blob(lon, lat, r, a, b), inner: blob(lon, lat, r, a + 0.4, b, 0.55) }));

/** Meridianos a cada 30°: são eles que mostram a esfera girando */
const MERIDIANS = Array.from({ length: 12 }, (_, m) =>
	Array.from({ length: 31 }, (_, i): [number, number] => [m * 30, -90 + i * 6])
);
const PARALLELS = [-60, -30, 0, 30, 60].map((lat) =>
	Array.from({ length: 61 }, (_, i): [number, number] => [i * 6, lat])
);

/** Desenho da superfície para uma rotação: usado no SSR e a cada quadro */
function surface(rot: number, stops: number) {
	return {
		continents: CONTINENTS.map((c) => closedPath(c.outer, rot)),
		inner: CONTINENTS.map((c) => closedPath(c.inner, rot)),
		meridians: MERIDIANS.map((m) => openPath(m, rot)),
		beacons: Array.from({ length: stops }, (_, i) => {
			const p = project(i * PLANET_STOP_ANGLE, BEACON_LAT, rot);
			// Encolhe e some ao chegar na borda (escorço)
			const facing = Math.max(0, Math.min(1, (p.z - 0.05) / 0.35));
			const scale = 0.45 + 0.55 * Math.max(0, p.z);
			return { transform: `translate(${f(p.x)} ${f(p.y)}) scale(${scale.toFixed(3)})`, opacity: facing.toFixed(3) };
		}),
	};
}

/**
 * Prepara o giro do planeta já montado: devolve uma função que redesenha a
 * superfície para `rot` graus (estação i no centro em `i × PLANET_STOP_ANGLE`).
 * As cenas da seção animam a rotação e chamam essa função a cada quadro.
 */
export function createPlanetRotator(svg: Element) {
	const continents = Array.from(svg.querySelectorAll("[data-continent]"));
	const inner = Array.from(svg.querySelectorAll("[data-continent-inner]"));
	const meridians = Array.from(svg.querySelectorAll("[data-meridian]"));
	const beacons = Array.from(svg.querySelectorAll("[data-beacon-pos]"));
	return (rot: number) => {
		const s = surface(rot, beacons.length);
		continents.forEach((el, i) => el.setAttribute("d", s.continents[i]));
		inner.forEach((el, i) => el.setAttribute("d", s.inner[i]));
		meridians.forEach((el, i) => el.setAttribute("d", s.meridians[i]));
		beacons.forEach((el, i) => {
			el.setAttribute("transform", s.beacons[i].transform);
			el.setAttribute("opacity", s.beacons[i].opacity);
		});
	};
}

/**
 * Planeta da seção "O que eu faço", em projeção ortográfica de verdade:
 * continentes, meridianos e estações estão em longitude/latitude e são
 * projetados na esfera (vista um pouco de cima, eixo inclinado como o
 * anel). Girar é mudar a longitude central: os traços se comprimem na borda
 * e passam para o outro lado. A luz (terminador e borda) é fixa, como a de
 * uma estrela. Cada serviço é uma estação (`.planet-beacon`), que as cenas
 * acendem junto com o painel do serviço.
 */
export default function ServicePlanet({ services, className = "" }: Props) {
	const s = surface(0, services.length);
	const parallels = PARALLELS.map((p) => openPath(p, 0));

	return (
		<svg viewBox="0 0 500 500" aria-hidden="true" className={className}>
			<defs>
				<radialGradient id="planet-base" cx="38%" cy="32%" r="75%">
					<stop offset="0" stopColor="#4f46e5" />
					<stop offset="0.55" stopColor="#272372" />
					<stop offset="1" stopColor="#13113a" />
				</radialGradient>
				{/* Escurece de leve a borda: o círculo lê como esfera sem sumir no céu */}
				<radialGradient id="planet-limb" cx="50%" cy="50%" r="50%">
					<stop offset="0.7" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.5" />
				</radialGradient>
				{/* Luz vindo do alto à esquerda; o lado oposto entra na noite */}
				<linearGradient id="planet-terminator" x1="0.15" y1="0.1" x2="0.95" y2="0.85">
					<stop offset="0.5" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.62" />
				</linearGradient>
				{/* Contorno aceso do lado da luz, ainda visível do lado da noite */}
				<linearGradient id="planet-rim" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
					<stop offset="0" stopColor="#a5f3fc" stopOpacity="0.85" />
					<stop offset="0.6" stopColor="#67e8f9" stopOpacity="0.35" />
					<stop offset="1" stopColor="#8b5cf6" stopOpacity="0.45" />
				</linearGradient>
				<radialGradient id="planet-glow" cx="50%" cy="50%" r="50%">
					<stop offset="0.72" stopColor="#22d3ee" stopOpacity="0" />
					<stop offset="0.79" stopColor="#22d3ee" stopOpacity="0.22" />
					<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
				</radialGradient>
				<linearGradient id="planet-ring" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#8b5cf6" stopOpacity="0.15" />
					<stop offset="0.3" stopColor="#a78bfa" stopOpacity="0.9" />
					<stop offset="0.7" stopColor="#67e8f9" stopOpacity="0.85" />
					<stop offset="1" stopColor="#22d3ee" stopOpacity="0.15" />
				</linearGradient>
				<clipPath id="planet-clip">
					<circle cx={C} cy={C} r={R} />
				</clipPath>
			</defs>

			{/* Atmosfera */}
			<circle cx={C} cy={C} r={R * 1.3} fill="url(#planet-glow)" />

			{/* Metade de trás do anel, atrás do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`} fill="none" stroke="url(#planet-ring)">
				<path d={`M${C - 238} ${C} A238 54 0 0 1 ${C + 238} ${C}`} strokeWidth="2.5" opacity="0.8" />
				<path d={`M${C - 214} ${C} A214 48 0 0 1 ${C + 214} ${C}`} strokeWidth="1" opacity="0.5" />
			</g>

			<g clipPath="url(#planet-clip)">
				<circle cx={C} cy={C} r={R} fill="url(#planet-base)" />

				<g fill="none" stroke="#a5f3fc" strokeWidth="1">
					{parallels.map((d, i) => (
						<path key={i} d={d} strokeOpacity="0.1" />
					))}
					{s.meridians.map((d, i) => (
						<path key={i} data-meridian="" d={d} strokeOpacity="0.1" />
					))}
				</g>

				{s.continents.map((d, i) => (
					<g key={i}>
						<path data-continent="" d={d} fill="#67e8f9" fillOpacity="0.16" stroke="#a5f3fc" strokeOpacity="0.5" strokeWidth="1.2" />
						<path data-continent-inner="" d={s.inner[i]} fill="none" stroke="#a5f3fc" strokeOpacity="0.28" strokeWidth="1" />
					</g>
				))}

				<circle cx={C} cy={C} r={R} fill="url(#planet-terminator)" />
				<circle cx={C} cy={C} r={R} fill="url(#planet-limb)" />

				{/* Estações por cima da sombra: acendem junto com o painel do serviço */}
				{services.map((service, i) => (
					<g key={service.id} className="planet-beacon">
						<g data-beacon-pos="" transform={s.beacons[i].transform} opacity={s.beacons[i].opacity}>
							<circle r="22" fill="none" stroke="#67e8f9" strokeOpacity="0.4" />
							<circle r="13" fill="#22d3ee" fillOpacity="0.18" stroke="#67e8f9" strokeOpacity="0.85" />
							<circle r="5" fill="#ecfeff" />
						</g>
					</g>
				))}
			</g>

			{/* Borda iluminada */}
			<circle cx={C} cy={C} r={R} fill="none" stroke="url(#planet-rim)" strokeWidth="1.5" />

			{/* Metade da frente do anel, por cima do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`} fill="none" stroke="url(#planet-ring)">
				<path d={`M${C - 238} ${C} A238 54 0 0 0 ${C + 238} ${C}`} strokeWidth="3" />
				<path d={`M${C - 214} ${C} A214 48 0 0 0 ${C + 214} ${C}`} strokeWidth="1.2" opacity="0.6" />
				<circle cx={C + 238} cy={C} r="6" fill="#c4b5fd" stroke="none" />
			</g>
		</svg>
	);
}
