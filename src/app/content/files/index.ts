import { imageSize } from "image-size";

/**
 * Validação de arquivos enviados pelo admin. Tudo que vem do CMS é não
 * confiável: o formato é decidido pelo **conteúdo** do arquivo (nunca pela
 * extensão), e só entram formatos de imagem que o navegador mostra sem
 * executar nada. SVG, por exemplo, é recusado de propósito (pode ter script).
 */

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export type ImageType = "png" | "jpg" | "webp";

export interface ImageInfo {
	width: number;
	height: number;
	type: ImageType;
}

const IMAGE_TYPES: readonly string[] = ["png", "jpg", "webp"];

/** Nome de arquivo simples: sem pastas, sem `..`, sem começar com ponto */
export function assertSimpleFilename(name: string): string {
	// eslint-disable-next-line no-control-regex
	if (!name || /[\\/\u0000-\u001f]/.test(name) || name.startsWith(".") || name.includes("..")) {
		throw new Error(`nome de arquivo inválido "${name}" (use só o nome, sem pastas)`);
	}
	return name;
}

/**
 * Caminho relativo com subpastas (como o Keystatic grava, ex.: `items/0/image.webp`):
 * cada trecho é um nome simples, então nada escapa da pasta do campo.
 */
export function assertSafeRelativePath(relative: string): string {
	if (!relative || relative.startsWith("/") || relative.endsWith("/")) {
		throw new Error(`caminho de arquivo inválido "${relative}"`);
	}
	for (const part of relative.split("/")) assertSimpleFilename(part);
	return relative;
}

/** Confere o formato (PNG, JPEG ou WebP) pelo conteúdo e devolve as dimensões */
export function inspectImage(data: Uint8Array): ImageInfo {
	if (data.byteLength > MAX_IMAGE_BYTES) {
		throw new Error("a imagem passa de 2 MB (reduza o arquivo antes de enviar)");
	}
	let info: ReturnType<typeof imageSize>;
	try {
		info = imageSize(data);
	} catch {
		throw new Error("o arquivo não é uma imagem reconhecida (use PNG, JPEG ou WebP)");
	}
	const { width, height, type } = info;
	if (!type || !IMAGE_TYPES.includes(type)) {
		throw new Error(`formato "${type}" não aceito (use PNG, JPEG ou WebP)`);
	}
	if (!width || !height) throw new Error("a imagem não tem dimensões legíveis");
	return { width, height, type: type as ImageType };
}

/** Confere se o arquivo é um PDF (começa com `%PDF-`) e se cabe no limite */
export function assertPdf(data: Uint8Array): void {
	if (data.byteLength > MAX_PDF_BYTES) throw new Error("o PDF passa de 5 MB");
	const head = String.fromCharCode(...data.subarray(0, 5));
	if (head !== "%PDF-") throw new Error("o arquivo não é um PDF");
}
