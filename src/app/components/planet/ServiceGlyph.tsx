import { useId } from "react";
import { ServiceIcon } from "./services";

interface Props {
	icon: ServiceIcon;
	className?: string;
}

/**
 * Ícone vetorial de cada serviço, no meio-termo entre linha e ilustração:
 * contorno fino claro com um único acento preenchido em gradiente
 * (ciano → violeta). Decorativo: o título do serviço já diz o que é.
 */
export default function ServiceGlyph({ icon, className = "" }: Props) {
	// Um id por instância: dois serviços com o mesmo ícone não repetem o id
	const gradientId = `glyph-${icon}-${useId().replace(/:/g, "")}`;
	return (
		<svg
			viewBox="0 0 64 64"
			aria-hidden="true"
			className={className}
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<defs>
				<linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#22d3ee" />
					<stop offset="1" stopColor="#8b5cf6" />
				</linearGradient>
			</defs>
			{icon === "web" && (
				<>
					{/* Janela de navegador com uma órbita passando por ela */}
					<rect x="8" y="14" width="48" height="36" rx="5" />
					<path d="M8 23h48" />
					<circle cx="14" cy="18.5" r="1.2" fill="currentColor" />
					<circle cx="19" cy="18.5" r="1.2" fill="currentColor" />
					<circle cx="32" cy="37" r="7" fill={`url(#${gradientId})`} stroke="none" />
					<ellipse cx="32" cy="37" rx="14" ry="4.5" transform="rotate(-18 32 37)" opacity="0.7" />
				</>
			)}
			{icon === "mobile" && (
				<>
					{/* Celular com um satélite em sinal */}
					<rect x="20" y="10" width="24" height="44" rx="5" />
					<path d="M29 15h6" />
					<rect x="25" y="22" width="14" height="18" rx="2" fill={`url(#${gradientId})`} stroke="none" />
					<circle cx="32" cy="48" r="1.6" fill="currentColor" />
					<path d="M48 14a8 8 0 0 1 4 7M47 9a14 14 0 0 1 9 12" opacity="0.7" />
				</>
			)}
			{icon === "desktop" && (
				<>
					{/* Monitor com uma janela em gradiente */}
					<rect x="8" y="12" width="48" height="32" rx="4" />
					<path d="M26 52h12M32 44v8" />
					<rect x="16" y="19" width="20" height="14" rx="2" fill={`url(#${gradientId})`} stroke="none" />
					<path d="M40 22h9M40 28h6M16 38h33" opacity="0.7" />
				</>
			)}
			{icon === "hardware" && (
				<>
					{/* Braço robótico sobre um chip */}
					<rect x="12" y="44" width="40" height="10" rx="3" />
					<path d="M18 49h4M28 49h4M38 49h4" opacity="0.7" />
					<path d="M24 44V34l12-12" />
					<circle cx="24" cy="34" r="3" fill={`url(#${gradientId})`} stroke="none" />
					<circle cx="36" cy="22" r="3" fill={`url(#${gradientId})`} stroke="none" />
					<path d="M36 22l9-4M45 18l4 4M45 18l1-6" />
				</>
			)}
		</svg>
	);
}
