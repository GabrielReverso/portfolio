export type Signature = "mobile" | "desktop" | "web" | "hardware";

interface SignatureStar {
	id: Signature;
	label: string;
	x: number;
	y: number;
}

/**
 * Estrelas-assinatura ao redor da foto, em % da área da imagem. A trilha
 * (na ordem do array) forma um arco em volta da cabeça sem cruzar o rosto.
 */
const SIGNATURE_STARS: SignatureStar[] = [
	{ id: "hardware", label: "Hardware", x: -4, y: 58 },
	{ id: "mobile", label: "Mobile", x: 6, y: -2 },
	{ id: "desktop", label: "Desktop", x: 88, y: -6 },
	{ id: "web", label: "Web", x: 100, y: 50 },
];

/**
 * Constelação-assinatura do hero: quatro estrelas (Mobile, Desktop, Web e
 * Hardware) ligadas por linhas ao redor da foto. É decorativa — as quatro
 * frentes também aparecem em texto no hero — e é animada pela timeline de
 * MainSection via os atributos `data-signature` e `data-signature-line`.
 */
export default function HeroConstellation() {
	const path = SIGNATURE_STARS;

	return (
		<div
			aria-hidden="true"
			className="hero-deco pointer-events-none absolute inset-0 z-20"
		>
			<svg
				className="absolute inset-0 h-full w-full overflow-visible"
				viewBox="0 0 100 100"
				preserveAspectRatio="none"
			>
				{path.slice(1).map((star, i) => (
					<line
						key={star.id}
						data-signature-line
						x1={path[i].x}
						y1={path[i].y}
						x2={star.x}
						y2={star.y}
						pathLength={1}
						stroke="#99f6ff"
						strokeOpacity={0.45}
						strokeWidth={0.22}
						strokeDasharray="1"
					/>
				))}
			</svg>
			{SIGNATURE_STARS.map((star) => (
				<span
					key={star.id}
					data-signature={star.id}
					className="signature-star absolute flex items-center gap-2 -translate-x-1/2 -translate-y-1/2"
					style={{ left: `${star.x}%`, top: `${star.y}%` }}
				>
					<span className="signature-star__dot" />
					<span className="signature-star__label">{star.label}</span>
				</span>
			))}
		</div>
	);
}
