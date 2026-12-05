import { test } from "node:test";
import assert from "node:assert/strict";
import {
	MAX_IMAGE_BYTES,
	MAX_PDF_BYTES,
	assertPdf,
	assertSafeRelativePath,
	assertSimpleFilename,
	inspectImage,
} from "../src/app/content/files/index.ts";

const b64 = (s) => new Uint8Array(Buffer.from(s, "base64"));
const PNG = b64("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==");
const WEBP = b64("UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==");
// JPEG mínimo: SOI, APP0 (JFIF), SOF0 de 3×2 e EOI
const JPEG = new Uint8Array([
	0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
	0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x02, 0x00, 0x03, 0x01, 0x01, 0x11, 0x00, 0xff, 0xd9,
]);
const text = (s) => new Uint8Array(Buffer.from(s));

test("nomes de arquivo simples passam", () => {
	for (const ok of ["a.webp", "Meu-arquivo_2.png", "curriculo.pdf"]) assert.equal(assertSimpleFilename(ok), ok);
});

test("nomes que escapam da pasta ou são estranhos são recusados", () => {
	for (const bad of ["", "../x", "a/b", "a\\b", ".env", "x\0.png", "..", "/etc/passwd", "C:\\x.png", "a/../b"]) {
		assert.throws(() => assertSimpleFilename(bad), undefined, JSON.stringify(bad));
	}
});

test("caminhos relativos do Keystatic (com subpastas) passam", () => {
	for (const ok of ["a.webp", "items/0/image.webp", "blocks/0/value/images/1.webp", "codap/capa.webp"]) {
		assert.equal(assertSafeRelativePath(ok), ok);
	}
});

test("caminhos que escapam da pasta são recusados", () => {
	const bad = ["", "/abs.png", "../x.png", "a/../b.png", "a//b.png", "a/./b.png", "a/.env", ".env", "a\\b.png", "a/b\u0000.png", "a/"];
	for (const path of bad) assert.throws(() => assertSafeRelativePath(path), undefined, JSON.stringify(path));
});

test("imagens reais são aceitas, com as dimensões do arquivo", () => {
	assert.deepEqual(inspectImage(PNG), { width: 1, height: 1, type: "png" });
	assert.equal(inspectImage(WEBP).type, "webp");
	assert.deepEqual(inspectImage(JPEG), { width: 3, height: 2, type: "jpg" });
});

test("SVG, HTML, texto e bytes aleatórios não passam por imagem", () => {
	const svg = text('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>');
	for (const bad of [svg, text("<html><script>alert(1)</script></html>"), text("não sou imagem"), new Uint8Array([1, 2, 3, 4])]) {
		assert.throws(() => inspectImage(bad));
	}
});

test("imagem acima do limite é recusada, mesmo sendo válida", () => {
	const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
	big.set(PNG);
	assert.throws(() => inspectImage(big), /2 MB/);
});

test("PDF: aceita o cabeçalho certo e recusa o resto", () => {
	assertPdf(text("%PDF-1.4\n…"));
	assert.throws(() => assertPdf(text("<html></html>")));
	assert.throws(() => assertPdf(text("PDF-1.4")));
	const big = new Uint8Array(MAX_PDF_BYTES + 1);
	big.set(text("%PDF-1.4"));
	assert.throws(() => assertPdf(big), /5 MB/);
});
