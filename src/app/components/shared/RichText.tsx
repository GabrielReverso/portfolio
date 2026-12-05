import { Fragment } from "react";
import ExternalLink from "./ExternalLink";
import { isSafeUrl } from "@/app/utils/safeUrl";

interface Props {
	text: string;
}

/**
 * Texto com as marcações do conteúdo editável (`content/`): `*Nome*` vira um
 * destaque e `[texto](url)` vira link externo (nova aba). O estilo dos dois
 * vem do contêiner `.modal`.
 */
export default function RichText({ text }: Props) {
	const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*[^*]+\*)/g);
	return (
		<>
			{parts.map((part, i) => {
				const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
				if (link) {
					// Link inseguro (ex.: `javascript:`): mostra só o texto, sem href
					if (!isSafeUrl(link[2])) return <Fragment key={i}>{link[1]}</Fragment>;
					return (
						<ExternalLink key={i} href={link[2]}>
							{link[1]}
						</ExternalLink>
					);
				}
				const strong = /^\*([^*]+)\*$/.exec(part);
				if (strong) {
					return (
						<span key={i} className="project">
							{strong[1]}
						</span>
					);
				}
				return <Fragment key={i}>{part}</Fragment>;
			})}
		</>
	);
}
