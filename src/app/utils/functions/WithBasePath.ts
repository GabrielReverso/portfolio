/**
 * Prefixa um caminho de arquivo de `public/` com o basePath do site
 * ("/portfolio" em produção, vazio em desenvolvimento).
 */
export default function withBasePath(path: string) {
	return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
