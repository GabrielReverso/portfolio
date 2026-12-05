import { test } from "node:test";
import assert from "node:assert/strict";
import { stationFor } from "../src/app/content/services/index.ts";

test("estações ficam dentro dos limites do planeta, para qualquer quantidade", () => {
	for (let count = 1; count <= 12; count++) {
		const stations = Array.from({ length: count }, (_, i) => stationFor(i, count));
		for (const s of stations) {
			assert.ok(s.lat >= 6 && s.lat <= 34, `lat ${s.lat} (n=${count})`);
			assert.ok(s.lon >= 0 && s.lon < 360, `lon ${s.lon} (n=${count})`);
		}
		assert.equal(new Set(stations.map((s) => s.lon)).size, count, `longitudes distintas (n=${count})`);
	}
});

test("com 4 serviços, as latitudes são as de hoje e a primeira estação está em 20°", () => {
	const stations = [0, 1, 2, 3].map((i) => stationFor(i, 4));
	assert.deepEqual(stations.map((s) => s.lat), [18, 6, 32, 12]);
	assert.equal(stations[0].lon, 20);
});

test("com 7 serviços, estações vizinhas ficam a pelo menos 45° de distância", () => {
	const lons = Array.from({ length: 7 }, (_, i) => stationFor(i, 7).lon);
	for (let i = 0; i < 7; i++) {
		const gap = (lons[(i + 1) % 7] - lons[i] + 360) % 360;
		assert.ok(gap >= 45, `vão de ${gap}°`);
	}
});
