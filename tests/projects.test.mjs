import { test } from "node:test";
import assert from "node:assert/strict";
import { sortProjects, withCatalog } from "../src/app/content/projects/index.ts";

const p = (slug, order) => ({ slug, order });

test("ordena pelo campo order, sem depender da ordem dos arquivos", () => {
	assert.deepEqual(sortProjects([p("c", 3), p("a", 1), p("b", 2)]).map((x) => x.slug), ["a", "b", "c"]);
});

test("lacunas na numeração não aparecem no resultado", () => {
	const sorted = sortProjects([p("x", 7), p("y", 1), p("z", 3)]);
	assert.deepEqual(sorted.map((x) => x.slug), ["y", "z", "x"]);
	assert.deepEqual(withCatalog(sorted).map((x) => x.catalog), ["GR-01", "GR-02", "GR-03"]);
});

test("order repetido derruba o build, citando os dois projetos", () => {
	assert.throws(() => sortProjects([p("a", 2), p("b", 2)]), (error) => {
		assert.match(error.message, /a/);
		assert.match(error.message, /b/);
		assert.match(error.message, /2/);
		return true;
	});
});

test("lista vazia continua vazia, e não altera a original", () => {
	assert.deepEqual(sortProjects([]), []);
	const original = [p("b", 2), p("a", 1)];
	sortProjects(original);
	assert.deepEqual(original.map((x) => x.slug), ["b", "a"]);
});

test("o catálogo ganha dois dígitos e passa de 9", () => {
	const many = Array.from({ length: 12 }, (_, i) => p(`p${i}`, i + 1));
	const codes = withCatalog(sortProjects(many)).map((x) => x.catalog);
	assert.equal(codes[0], "GR-01");
	assert.equal(codes[9], "GR-10");
	assert.equal(codes[11], "GR-12");
});
