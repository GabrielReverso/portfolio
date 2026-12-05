import { readFile } from "node:fs/promises";
import path from "node:path";
import type { StaticImageData } from "next/image";
import { assertPdf, assertSimpleFilename, inspectImage } from "./index";

/**
 * Leitura dos arquivos enviados pelo admin (no servidor, no build). Cada
 * função confere o nome, lê o arquivo de dentro da pasta indicada e valida o
 * conteúdo; qualquer problema vira um erro com o item e o campo (`where`),
 * que derruba o build.
 */

async function readInside(publicDir: string, filename: string, where: string): Promise<Uint8Array> {
	try {
		const root = path.resolve(process.cwd(), publicDir);
		const full = path.resolve(root, assertSimpleFilename(filename));
		if (path.dirname(full) !== root) throw new Error(`nome de arquivo inválido "${filename}"`);
		return new Uint8Array(await readFile(full));
	} catch (error) {
		const reason =
			error instanceof Error && "code" in error && error.code === "ENOENT"
				? `o arquivo "${filename}" não existe em ${publicDir}`
				: error instanceof Error
					? error.message
					: String(error);
		throw new Error(`${where}: ${reason}`);
	}
}

/** Imagem do CMS no formato que o `next/image` aceita (`src`, `width`, `height`) */
export async function readCmsImage(
	publicDir: string,
	publicPrefix: string,
	filename: string,
	where: string
): Promise<StaticImageData> {
	const data = await readInside(publicDir, filename, where);
	try {
		const { width, height } = inspectImage(data);
		return { src: `${publicPrefix}${filename}`, width, height };
	} catch (error) {
		throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`);
	}
}

/** PDF do CMS: confere o conteúdo e devolve o caminho público */
export async function readCmsPdf(
	publicDir: string,
	publicPrefix: string,
	filename: string,
	where: string
): Promise<string> {
	const data = await readInside(publicDir, filename, where);
	try {
		assertPdf(data);
	} catch (error) {
		throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`);
	}
	return `${publicPrefix}${filename}`;
}
