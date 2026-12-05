import { test } from "node:test";
import assert from "node:assert/strict";
import { dateValue, formatPeriod, sortJourney } from "../src/app/content/journey/index.ts";

const entry = (slug, start, end) => ({
	slug,
	kind: "job",
	title: slug,
	role: "x",
	start,
	...(end ? { end } : {}),
	summary: "x",
});

test("sortJourney ordena pelo início", () => {
	const list = [entry("c", "2025"), entry("a", "2018"), entry("b", "2022-02")];
	assert.deepEqual(sortJourney(list).map((e) => e.slug), ["a", "b", "c"]);
});

test("sortJourney mantém a ordem da lista em empate e não muta a entrada", () => {
	const list = [entry("x", "2022"), entry("y", "2022"), entry("a", "2020")];
	const copy = [...list];
	assert.deepEqual(sortJourney(list).map((e) => e.slug), ["a", "x", "y"]);
	assert.deepEqual(list, copy);
});

test("sortJourney aceita lista vazia", () => {
	assert.deepEqual(sortJourney([]), []);
});

test("dateValue converte ano e mês em anos decimais", () => {
	assert.equal(dateValue("2025", "start"), 2025.05);
	assert.equal(dateValue("2025", "end"), 2025.95);
	assert.equal(dateValue("2026-07", "start"), 2026 + 6 / 12);
	assert.throws(() => dateValue("2025-13x", "start"));
	assert.throws(() => dateValue("25", "start"));
	assert.throws(() => dateValue("2025-13", "start"), /Data inválida/);
	assert.throws(() => dateValue("2025-00", "end"), /Data inválida/);
});

test("formatPeriod escreve o período para leitura", () => {
	assert.equal(formatPeriod(entry("a", "2022-02", "2026-12")), "fev. 2022 – dez. 2026");
	assert.equal(formatPeriod(entry("a", "2026-07")), "Desde jul. 2026");
	assert.equal(formatPeriod(entry("a", "2025", "2025")), "2025");
});
