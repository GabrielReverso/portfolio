import { test } from "node:test";
import assert from "node:assert/strict";
import { isSafeUrl, safeUrl } from "../src/app/utils/safeUrl.ts";

const safe = ["https://github.com/x", "mailto:a@b.co", "  https://x.dev/a?b=1  "];
const unsafe = [
	"javascript:alert(1)",
	" JaVaScRiPt:alert(1)",
	"java\tscript:alert(1)",
	"data:text/html,x",
	"http://x.com",
	"//evil.com",
	"/relativo",
	"",
	"https://",
	"not a url",
];

test("aceita https e mailto", () => {
	for (const url of safe) assert.equal(isSafeUrl(url), true, url);
});

test("rejeita protocolos perigosos, relativos e inválidos", () => {
	for (const url of unsafe) assert.equal(isSafeUrl(url), false, JSON.stringify(url));
});

test("safeUrl devolve a URL aparada ou null", () => {
	assert.equal(safeUrl("  https://x.dev/a?b=1  "), "https://x.dev/a?b=1");
	assert.equal(safeUrl("mailto:a@b.co"), "mailto:a@b.co");
	for (const url of unsafe) assert.equal(safeUrl(url), null, JSON.stringify(url));
});
