/** Protocolos aceitos em links vindos de conteúdo editável (CMS) */
const SAFE_PROTOCOLS = ["https:", "mailto:"];

/**
 * Diz se a URL é segura para virar um `href`: só `https:` e `mailto:`.
 * Rejeita `javascript:`, `data:`, `http:`, caminhos relativos e texto que
 * não é URL. Todo link que vem do CMS deve passar por aqui.
 */
export function isSafeUrl(url: string): boolean {
	return safeUrl(url) !== null;
}

/** A URL aparada, se for segura; senão `null` */
export function safeUrl(url: string): string | null {
	const trimmed = url.trim();
	try {
		return SAFE_PROTOCOLS.includes(new URL(trimmed).protocol) ? trimmed : null;
	} catch {
		return null;
	}
}
