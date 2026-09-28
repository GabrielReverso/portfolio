import { ReactNode } from "react";

interface Props {
	href: string;
	children: ReactNode;
	className?: string;
	ariaLabel?: string;
}

/**
 * Link real (`<a>`) que abre em nova aba com `noopener noreferrer`.
 * Substitui os antigos `<span onClick>`: é focável por teclado e anunciado
 * como link por leitores de tela.
 */
export default function ExternalLink({
	href,
	children,
	className,
	ariaLabel,
}: Props) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			className={className}
			aria-label={ariaLabel}
		>
			{children}
		</a>
	);
}
