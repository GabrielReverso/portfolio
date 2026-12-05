import { Service } from "./services";

interface Props {
	services: Service[];
	className?: string;
}

/** Centro e raio do planeta no viewBox 500×500 */
const C = 250;
const R = 180;
/** Distância, na superfície, entre uma estação e a próxima */
export const PLANET_STOP_SPACING = 340;

/**
 * Contorno orgânico de um "continente": círculo deformado por harmônicos e
 * suavizado com curvas quadráticas pelos pontos médios. Determinístico (sem
 * aleatoriedade), para o SVG ser igual no servidor e no cliente.
 */
function blob(cx: number, cy: number, r: number, a: number, b: number) {
	const points = Array.from({ length: 20 }, (_, i) => {
		const t = (i / 20) * Math.PI * 2;
		const k = 1 + 0.24 * Math.sin(3 * t + a) + 0.12 * Math.sin(5 * t + b);
		return [cx + Math.cos(t) * r * k * 1.25, cy + Math.sin(t) * r * k * 0.8];
	});
	const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
	const start = mid(points[19], points[0]);
	let d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
	points.forEach((p, i) => {
		const m = mid(p, points[(i + 1) % 20]);
		d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
	});
	return `${d}Z`;
}

/** Continentes espalhados ao longo da faixa de superfície (x cresce com as paradas) */
const CONTINENTS = [
	[150, 170, 46, 0.4, 1.1],
	[270, 300, 60, 2.1, 0.3],
	[420, 200, 40, 1.3, 2.4],
	[560, 330, 54, 0.9, 1.7],
	[640, 150, 34, 2.8, 0.6],
	[780, 250, 62, 1.6, 2.9],
	[930, 160, 44, 0.2, 1.4],
	[990, 340, 38, 2.5, 0.9],
	[1120, 230, 58, 1.1, 2.2],
	[1270, 330, 42, 2.9, 1.5],
	[1330, 150, 50, 0.7, 0.2],
	[1480, 260, 60, 1.9, 2.6],
	[1620, 180, 40, 0.5, 1.8],
].map(([x, y, r, a, b]) => ({ x, y, r, d: blob(x, y, r, a, b), inner: blob(x, y, r * 0.55, a + 0.4, b) }));

/**
 * Planeta da seção "O que eu faço". A esfera (base, sombra da borda,
 * terminador, atmosfera e anel) é fixa; só a faixa de superfície
 * (`.planet-surface`) desliza dentro do recorte circular, o que dá a ilusão
 * de rotação. Cada serviço é uma estação (`.planet-beacon`) na superfície,
 * espaçada por PLANET_STOP_SPACING: deslocar a faixa em -i × espaçamento
 * coloca a estação i no centro do planeta.
 */
export default function ServicePlanet({ services, className = "" }: Props) {
	return (
		<svg viewBox="0 0 500 500" aria-hidden="true" className={className}>
			<defs>
				<radialGradient id="planet-base" cx="38%" cy="32%" r="75%">
					<stop offset="0" stopColor="#4338ca" />
					<stop offset="0.55" stopColor="#1e1b4b" />
					<stop offset="1" stopColor="#0b0a24" />
				</radialGradient>
				{/* Escurece a borda: é o que faz o círculo ler como esfera */}
				<radialGradient id="planet-limb" cx="50%" cy="50%" r="50%">
					<stop offset="0.6" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.85" />
				</radialGradient>
				{/* Luz vindo do alto à esquerda; o lado oposto mergulha na noite */}
				<linearGradient id="planet-terminator" x1="0.15" y1="0.1" x2="0.95" y2="0.85">
					<stop offset="0.45" stopColor="#020617" stopOpacity="0" />
					<stop offset="1" stopColor="#020617" stopOpacity="0.9" />
				</linearGradient>
				<radialGradient id="planet-glow" cx="50%" cy="50%" r="50%">
					<stop offset="0.72" stopColor="#22d3ee" stopOpacity="0" />
					<stop offset="0.8" stopColor="#22d3ee" stopOpacity="0.18" />
					<stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
				</radialGradient>
				<linearGradient id="planet-ring" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
					<stop offset="0.3" stopColor="#a78bfa" stopOpacity="0.7" />
					<stop offset="0.7" stopColor="#67e8f9" stopOpacity="0.6" />
					<stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
				</linearGradient>
				<clipPath id="planet-clip">
					<circle cx={C} cy={C} r={R} />
				</clipPath>
			</defs>

			{/* Atmosfera */}
			<circle cx={C} cy={C} r={R * 1.3} fill="url(#planet-glow)" />

			{/* Metade de trás do anel, atrás do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`}>
				<path
					d={`M${C - 238} ${C} A238 54 0 0 1 ${C + 238} ${C}`}
					fill="none"
					stroke="url(#planet-ring)"
					strokeWidth="2"
					opacity="0.55"
				/>
			</g>

			<g clipPath="url(#planet-clip)">
				<circle cx={C} cy={C} r={R} fill="url(#planet-base)" />

				{/* Paralelos fixos: a grade que a superfície atravessa */}
				{[-120, -60, 0, 60, 120].map((dy) => (
					<ellipse
						key={dy}
						cx={C}
						cy={C + dy}
						rx={Math.sqrt(R * R - dy * dy)}
						ry={6}
						fill="none"
						stroke="#a5f3fc"
						strokeOpacity="0.07"
					/>
				))}

				<g className="planet-surface">
					{CONTINENTS.map((c, i) => (
						<g key={i}>
							<path d={c.d} fill="#67e8f9" fillOpacity="0.14" stroke="#a5f3fc" strokeOpacity="0.45" strokeWidth="1.2" />
							<path d={c.inner} fill="none" stroke="#a5f3fc" strokeOpacity="0.25" strokeWidth="1" />
						</g>
					))}
					{services.map((service, i) => {
						const x = C + i * PLANET_STOP_SPACING;
						const y = C + (i % 2 === 0 ? -18 : 22);
						return (
							<g key={service.id} className="planet-beacon" transform={`translate(${x} ${y})`}>
								<circle r="22" fill="none" stroke="#67e8f9" strokeOpacity="0.35" />
								<circle r="13" fill="#22d3ee" fillOpacity="0.15" stroke="#67e8f9" strokeOpacity="0.8" />
								<circle r="5" fill="#ecfeff" />
							</g>
						);
					})}
				</g>

				<circle cx={C} cy={C} r={R} fill="url(#planet-terminator)" />
				<circle cx={C} cy={C} r={R} fill="url(#planet-limb)" />
			</g>

			{/* Borda iluminada */}
			<circle cx={C} cy={C} r={R} fill="none" stroke="#a5f3fc" strokeOpacity="0.25" />

			{/* Metade da frente do anel, por cima do planeta */}
			<g transform={`rotate(-16 ${C} ${C})`}>
				<path
					d={`M${C - 238} ${C} A238 54 0 0 0 ${C + 238} ${C}`}
					fill="none"
					stroke="url(#planet-ring)"
					strokeWidth="2.5"
				/>
				<circle cx={C + 238} cy={C} r="6" fill="#c4b5fd" />
			</g>
		</svg>
	);
}
