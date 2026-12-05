import { readFile } from "node:fs/promises";
import path from "node:path";
import type { StaticImageData } from "next/image";
import { assertPdf, assertSafeRelativePath, inspectImage } from "./index";

/**
 * Leitura dos arquivos enviados pelo admin (no servidor, no build). O Keystatic
 * guarda no YAML o caminho público completo (ex.: `/content/projects/x/capa.webp`);
 * cada função confere o prefixo esperado, valida o caminho, lê o arquivo de
 * dentro da pasta do campo e valida o conteúdo. Qualquer problema vira um erro
 * com o item e o campo (`where`), que derruba o build.
 */

async function readInside(
	publicDir: string,
	publicPrefix: string,
	publicPath: string,
	where: string
): Promise<Uint8Array> {
	try {
		if (!publicPath.startsWith(publicPrefix)) {
			throw new Error(`o caminho "${publicPath}" deve começar com ${publicPrefix}`);
		}
		const relative = assertSafeRelativePath(publicPath.slice(publicPrefix.length));
		const root = path.resolve(process.cwd(), publicDir);
		const full = path.resolve(root, relative);
		if (!full.startsWith(root + path.sep)) throw new Error(`caminho de arquivo inválido "${publicPath}"`);
		return new Uint8Array(await readFile(full));
	} catch (error) {
		const reason =
			error instanceof Error && "code" in error && error.code === "ENOENT"
				? `o arquivo "${publicPath}" não existe`
				: error instanceof Error
					? error.message
					: String(error);
		throw new Error(`${where}: ${reason}`);
	}
}

/**
 * Imagem do CMS no formato que o `next/image` aceita (`src`, `width`, `height`).
 * `publicDir` é a pasta no repositório (ex.: `public/content/projects`) e
 * `publicPrefix` o caminho público correspondente (ex.: `/content/projects/`).
 */
export async function readCmsImage(
	publicDir: string,
	publicPrefix: string,
	publicPath: string,
	where: string
): Promise<StaticImageData> {
	const data = await readInside(publicDir, publicPrefix, publicPath, where);
	try {
		const { width, height } = inspectImage(data);
		return { src: publicPath, width, height };
	} catch (error) {
		throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`);
	}
}

/** PDF do CMS: confere o conteúdo e devolve o caminho público */
export async function readCmsPdf(
	publicDir: string,
	publicPrefix: string,
	publicPath: string,
	where: string
): Promise<string> {
	const data = await readInside(publicDir, publicPrefix, publicPath, where);
	try {
		assertPdf(data);
	} catch (error) {
		throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`);
	}
	return publicPath;
}
