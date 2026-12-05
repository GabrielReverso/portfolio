import { Service, Station } from "./services";

interface Props {
	services: Service[];
	className?: string;
	/** Prefixo dos `id` internos (gradientes, recorte): cada instância na página precisa do seu */
	idPrefix?: string;
	/** Desenhar as estações dos serviços (o planeta do "Sobre mim" não tem) */
	stations?: boolean;
	/** Dentro de outro SVG: largura/altura em unidades do pai, centrado na origem */
	size?: number;
}

/** Centro e raio do planeta no viewBox 500×500 */
const C = 250;
const R = 180;
const DEG = Math.PI / 180;
/** Eixo inclinado como o anel (rotate(-16) no SVG) */
const ROLL = 16 * DEG;
/** Inclinação da vista, sempre de cima: assim o anel (equatorial) nunca vira */
const TILT_MIN = 6;
const TILT_MAX = 34;
/** Raios dos dois anéis no viewBox */
const RINGS = [238, 214];

/** Vista do planeta, em graus: longitude central e altura de quem olha */
export interface PlanetView {
	rot: number;
	tilt: number;
}

/** Vista que coloca a estação no centro do disco */
export function stationView(s: Service): PlanetView {
	return { rot: s.station.lon, tilt: Math.max(TILT_MIN, Math.min(TILT_MAX, s.station.lat)) };
}

interface Projected {
	x: number;
	y: number;
	/** > 0: de frente para quem olha; < 0: do outro lado do planeta */
	z: number;
}

/** Projeção ortográfica de um ponto (graus) do planeta visto de `view` */
function project(lon: number, lat: number, view: PlanetView): Projected {
	const lambda = (lon - view.rot) * DEG;
	const tilt = view.tilt * DEG;
	const phi = lat * DEG;
	const x = Math.cos(phi) * Math.sin(lambda);
	const y = Math.sin(phi);
	const z = Math.cos(phi) * Math.cos(lambda);
	const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
	const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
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
function closedPath(points: [number, number][], view: PlanetView) {
	const projected = points.map(([lon, lat]) => project(lon, lat, view));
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
function openPath(points: [number, number][], view: PlanetView) {
	let d = "";
	let drawing = false;
	points.forEach(([lon, lat]) => {
		const p = project(lon, lat, view);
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

/** Metade do anel (de trás ou da frente), achatada conforme a inclinação */
function ringPath(r: number, tilt: number, half: "back" | "front") {
	const ry = r * Math.sin(tilt * DEG);
	return `M${C - r} ${C} A${r} ${f(ry)} 0 0 ${half === "back" ? 1 : 0} ${C + r} ${C}`;
}

/** Desenho da superfície para uma vista: usado no SSR e a cada quadro */
function surface(view: PlanetView, stations: Station[]) {
	return {
		continents: CONTINENTS.map((c) => closedPath(c.outer, view)),
		inner: CONTINENTS.map((c) => closedPath(c.inner, view)),
		meridians: MERIDIANS.map((m) => openPath(m, view)),
		parallels: PARALLELS.map((p) => openPath(p, view)),
		rings: RINGS.map((r) => ({ back: ringPath(r, view.tilt, "back"), front: ringPath(r, view.tilt, "front") })),
		beacons: stations.map((st) => {
			const p = project(st.lon, st.lat, view);
			// Encolhe e some ao chegar na borda (escorço)
			const facing = Math.max(0, Math.min(1, (p.z - 0.05) / 0.35));
			const scale = 0.45 + 0.55 * Math.max(0, p.z);
			return { transform: `translate(${f(p.x)} ${f(p.y)}) scale(${scale.toFixed(3)})`, opacity: facing.toFixed(3) };
		}),
	};
}

/**
 * Prepara o giro do planeta já montado: devolve uma função que redesenha a
 * superfície e o anel para uma vista (`stationView` centraliza cada estação).
 * As cenas da seção animam a vista e chamam essa função a cada quadro. As
 * coordenadas das estações vêm dos atributos `data-lon`/`data-lat`.
 */
export function createPlanetRotator(svg: Element) {
	const all = (sel: string) => Array.from(svg.querySelectorAll(sel));
	const continents = all("[data-continent]");
	const inner = all("[data-continent-inner]");
	const meridians = all("[data-meridian]");
	const parallels = all("[data-parallel]");
	const ringsBack = all("[data-ring-back]");
	const ringsFront = all("[data-ring-front]");
	const beacons = all("[data-beacon-pos]");
	const stations = beacons.map((el) => ({
		lon: Number(el.getAttribute("data-lon")),
		lat: Number(el.getAttribute("data-lat")),
	}));
	return (view: PlanetView) => {
		const s = surface(view, stations);
		continents.forEach((el, i) => el.setAttribute("d", s.continents[i]));
		inner.forEach((el, i) => el.setAttribute("d", s.inner[i]));
		meridians.forEach((el, i) => el.setAttribute("d", s.meridians[i]));
		parallels.forEach((el, i) => el.setAttribute("d", s.parallels[i]));
		ringsBack.forEach((el, i) => el.setAttribute("d", s.rings[i].back));
		ringsFront.forEach((el, i) => el.setAttribute("d", s.rings[i].front));
		beacons.forEach((el, i) => {
			el.setAttribute("transform", s.beacons[i].transform);
			el.setAttribute("opacity", s.beacons[i].opacity);
		});
	};
}

/**
 * Planeta da seção "O que eu faço", em projeção ortográfica de verdade:
 * continentes, meridianos e estações estão em longitude/latitude e são
 * projetados na esfera (vista de cima, eixo inclinado como o anel). Cada
 * estação tem longitude e latitude próprias; a vista gira e inclina até
 * centralizá-la, e o anel abre ou fecha junto com a inclinação. Os traços se
 * comprimem na borda e passam para o outro lado. A luz (terminador e borda) é fixa, como a de
 * uma estrela. Cada serviço é uma estação (`.planet-beacon`), que as cenas
 * acendem junto com o painel do serviço.
 */
export default function ServicePlanet({
	services,
	className = "",
	idPrefix = "planet",
	stations = true,
	size,
}: Props) {
	const id = (name: string) => `${idPrefix}-${name}`;
	const url = (name: string) => `url(#${id(name)})`;
	const nested = size === undefined ? {} : { x: -size / 2, y: -size / 2, width: size, height: size };
	const s = surface(stationView(services[0]), services.map((sv) => sv.station));

	return (
		<svg viewBox="0 0 500 500" aria-hidden="true" className={className} {...nested}>
			<defs>
				<radialGradient id={id("base")} cx="38%" cy="32%" r="75%">
					<stop offset="0" stopColor="#4f46e5" />
					<stop offset="0.55" stopColor="#272372" />
					<stop offset="1" stopColor="#13113a" />
				</radialGradient>
				{/* Escurece de leve a borda: o círculo lê como esfera sem sumir no céu */}
				<radialGradient id={id("limb")} cx="50%" cy="50%" r="50%">
					<stop offset="0.7" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.5" />
				</radialGradient>
				{/* Luz vindo do alto à esquerda; o lado oposto entra na noite */}
				<linearGradient id={id("terminator")} x1="0.15" y1="0.1" x2="0.95" y2="0.85">
					<stop offset="0.5" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.62" />
				</linearGradient>
				{/* Contorno aceso do lado da luz, ainda visível do lado da noite */}
				<linearGradient id={id("rim")} x1="0.1" y1="0.1" x2="0.9" y2="0.9">
					<stop offset="0" stopColor="#a5f3fc" stopOpacity="0.85" />
					<stop offset="0.6" stopColor="#67e8f9" stopOpacity="0.35" />
					<stop offset="1" stopColor="#8b5cf6" stopOpacity="0.45" />
				</linearGradient>
				<radialGradient id={id("glow")} cx="50%" cy="50%" r="50%">
					<stop offset="0.72" stopColor="#22d3ee" stopOpacity="0" />
					<stop offset="0.79" stopColor="#22d3ee" stopOpacity="0.22" />
					<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
				</radialGradient>
				<linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#8b5cf6" stopOpacity="0.15" />
					<stop offset="0.3" stopColor="#a78bfa" stopOpacity="0.9" />
					<stop offset="0.7" stopColor="#67e8f9" stopOpacity="0.85" />
					<stop offset="1" stopColor="#22d3ee" stopOpacity="0.15" />
				</linearGradient>
				<clipPath id={id("clip")}>
					<circle cx={C} cy={C} r={R} />
				</clipPath>
			</defs>

			{/* Atmosfera */}
			<circle cx={C} cy={C} r={R * 1.3} fill={url("glow")} />

			{/* Metade de trás do anel, atrás do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`} fill="none" stroke={url("ring")}>
				<path data-ring-back="" d={s.rings[0].back} strokeWidth="2.5" opacity="0.8" />
				<path data-ring-back="" d={s.rings[1].back} strokeWidth="1" opacity="0.5" />
			</g>

			<g clipPath={url("clip")}>
				<circle cx={C} cy={C} r={R} fill={url("base")} />

				<g fill="none" stroke="#a5f3fc" strokeWidth="1">
					{s.parallels.map((d, i) => (
						<path key={i} data-parallel="" d={d} strokeOpacity="0.1" />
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

				<circle cx={C} cy={C} r={R} fill={url("terminator")} />
				<circle cx={C} cy={C} r={R} fill={url("limb")} />

				{/* Estações por cima da sombra: acendem junto com o painel do serviço.
				    O grupo `.planet-beacons` é animado só na chegada da seção; cada
				    `.planet-beacon` só pela cena fixa (nunca os dois no mesmo elemento) */}
				{stations && <g className="planet-beacons">
					{services.map((service, i) => (
						<g key={service.id} className="planet-beacon">
							<g
								data-beacon-pos=""
								data-lon={service.station.lon}
								data-lat={service.station.lat}
								transform={s.beacons[i].transform}
								opacity={s.beacons[i].opacity}
							>
								<circle r="22" fill="none" stroke="#67e8f9" strokeOpacity="0.4" />
								<circle r="13" fill="#22d3ee" fillOpacity="0.18" stroke="#67e8f9" strokeOpacity="0.85" />
								<circle r="5" fill="#ecfeff" />
							</g>
						</g>
					))}
				</g>}
			</g>

			{/* Borda iluminada */}
			<circle cx={C} cy={C} r={R} fill="none" stroke={url("rim")} strokeWidth="1.5" />

			{/* Metade da frente do anel, por cima do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`} fill="none" stroke={url("ring")}>
				<path data-ring-front="" d={s.rings[0].front} strokeWidth="3" />
				<path data-ring-front="" d={s.rings[1].front} strokeWidth="1.2" opacity="0.6" />
				<circle cx={C + 238} cy={C} r="6" fill="#c4b5fd" stroke="none" />
			</g>
		</svg>
	);
}
