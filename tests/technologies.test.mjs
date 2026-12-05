import { test } from "node:test";
import assert from "node:assert/strict";
import { splitRows } from "../src/app/content/technologies/index.ts";
import { LOGO_LABELS, LOGO_NAMES } from "../src/app/content/technologies/logos.ts";

const items = (n) => Array.from({ length: n }, (_, i) => i);

test("divide as secundárias em até duas faixas, a primeira com a metade de cima", () => {
	assert.deepEqual(splitRows(items(13)).map((r) => r.length), [7, 6]);
	assert.deepEqual(splitRows(items(2)).map((r) => r.length), [1, 1]);
});

test("não desenha faixa vazia", () => {
	assert.deepEqual(splitRows([]), []);
	assert.deepEqual(splitRows(items(1)).map((r) => r.length), [1]);
});

test("a lista de logos tem 21 nomes únicos, todos com rótulo", () => {
	assert.equal(LOGO_NAMES.length, 21);
	assert.equal(new Set(LOGO_NAMES).size, 21);
	for (const name of LOGO_NAMES) assert.ok(LOGO_LABELS[name], name);
});
