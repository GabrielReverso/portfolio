import { test } from "node:test";
import assert from "node:assert/strict";
import { trajectoryPath, trajectoryPoint, trajectoryY } from "../src/app/components/timeline/trajectory.ts";

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("a curva começa e termina nas alturas de lançamento e saída", () => {
	near(trajectoryY(0), 0.4);
	near(trajectoryY(1), 0.3);
});

test("o ápice é o ponto mais alto (menor y) e fica em u = 0,55", () => {
	near(trajectoryY(0.55), 0.12);
	for (let u = 0; u <= 1; u += 0.01) assert.ok(trajectoryY(u) >= 0.12 - 1e-9);
});

test("a curva é contínua no ápice (sem degrau entre os dois trechos)", () => {
	near(trajectoryY(0.55 - 1e-9), trajectoryY(0.55 + 1e-9), 1e-6);
});

test("trajectoryPoint: x é u × largura, y é a altura × a altura do trilho", () => {
	const p = trajectoryPoint(0.25, 1000, 200);
	near(p.x, 250);
	near(p.y, trajectoryY(0.25) * 200);
});

test("o ângulo da sonda: sobe (negativo) antes do ápice, nivelado nele e desce (positivo) depois", () => {
	assert.ok(trajectoryPoint(0.2, 1000, 200).angle < 0);
	near(trajectoryPoint(0.55, 1000, 200).angle, 0, 1e-6);
	assert.ok(trajectoryPoint(0.9, 1000, 200).angle > 0);
});

test("trajectoryPath: começa em M0, tem um segmento cúbico por trecho e termina no fim do trilho", () => {
	const d = trajectoryPath(1000, 200, 10);
	assert.match(d, /^M0 80\.00 /);
	assert.equal(d.split("C").length - 1, 10);
	assert.match(d, / 1000\.00 60\.00$/);
});

test("trajectoryPath usa 24 segmentos por padrão e escala com o trilho", () => {
	assert.equal(trajectoryPath(500, 100).split("C").length - 1, 24);
	assert.match(trajectoryPath(500, 100), / 500\.00 30\.00$/);
});
