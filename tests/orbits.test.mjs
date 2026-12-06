import { test } from "node:test";
import assert from "node:assert/strict";
import { ORBITS, SYSTEM_CENTER, orbitPosition, orbitTransform } from "../src/app/components/system/orbits.ts";

test("existe exatamente uma órbita \"home\" e os ids são únicos", () => {
	assert.equal(ORBITS.filter((o) => o.kind === "home").length, 1);
	assert.equal(new Set(ORBITS.map((o) => o.id)).size, ORBITS.length);
});

test("cada órbita cabe no viewBox 600×600 e tem período positivo", () => {
	for (const o of ORBITS) {
		assert.ok(o.rx > 0 && o.rx < SYSTEM_CENTER, o.id);
		assert.ok(o.tilt > 0 && o.tilt < 1, o.id);
		assert.ok(o.period > 0, o.id);
	}
});

test("a posição fica dentro do viewBox em qualquer instante", () => {
	for (const o of ORBITS) {
		for (let t = 0; t < o.period; t += o.period / 50) {
			const p = orbitPosition(o, t);
			assert.ok(p.x >= 0 && p.x <= 600 && p.y >= 0 && p.y <= 600, `${o.id} t=${t}`);
		}
	}
});

test("depth fica entre -1 e 1 e a órbita se repete a cada período", () => {
	const o = ORBITS[1];
	for (let t = 0; t < 200; t += 7) {
		const p = orbitPosition(o, t);
		assert.ok(p.depth >= -1 && p.depth <= 1);
		const again = orbitPosition(o, t + o.period);
		assert.ok(Math.abs(p.x - again.x) < 1e-6 && Math.abs(p.y - again.y) < 1e-6);
	}
});

test("orbitTransform gira em torno do centro do sistema", () => {
	assert.equal(orbitTransform(), `rotate(-16 ${SYSTEM_CENTER} ${SYSTEM_CENTER})`);
});
