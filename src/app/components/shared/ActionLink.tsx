import { ComponentProps, ReactNode } from "react";
import FontelloIcon from "./FontelloIcon";

interface Props {
	href: string;
	children: ReactNode;
	icon: ComponentProps<typeof FontelloIcon>["name"];
	/** "primary": a ação principal do bloco (uma por bloco); "secondary": as demais. */
	variant?: "primary" | "secondary";
	/** Abre em nova aba com `noopener noreferrer` (links externos). */
	external?: boolean;
	/** Baixa o arquivo em vez de navegar (currículo). */
	download?: boolean;
	/** Halo cônico animado ao redor, reservado ao destaque do hero. */
	glow?: boolean;
	className?: string;
}

/**
 * Botão de ação do portfólio: sempre um `<a>` real. O fundo fica num span
 * interno porque o scale do hover do halo cria um contexto de empilhamento,
 * e o halo (z-index -1) seria pintado por cima de um fundo no próprio `<a>`.
 */
export default function ActionLink({
	href,
	children,
	icon,
	variant = "secondary",
	external = false,
	download = false,
	glow = false,
	className = "",
}: Props) {
	const surface =
		variant === "primary"
			? "bg-gradient-to-r from-cyan-700 to-violet-600 text-white group-hover:from-cyan-800 group-hover:to-violet-700"
			: "bg-white/[0.06] text-slate-100 ring-1 ring-inset ring-white/15 backdrop-blur-sm group-hover:bg-white/[0.12] group-hover:ring-white/30";

	return (
		<a
			href={href}
			download={download || undefined}
			target={external ? "_blank" : undefined}
			rel={external ? "noopener noreferrer" : undefined}
			className={`group relative block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 ${
				glow ? "animated-shadow" : ""
			} ${className}`}
		>
			<span
				className={`flex items-center justify-center gap-2 h-14 md:h-16 w-full px-5 whitespace-nowrap rounded-xl text-lg md:text-xl font-bold transition-colors ${surface}`}
			>
				<FontelloIcon name={icon} classStyling="text-xl md:text-2xl" />
				{children}
			</span>
		</a>
	);
}
