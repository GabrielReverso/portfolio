import type { NextConfig } from "next";

/** Cabeçalhos do admin e da API: fora dos buscadores, sem iframe, sem cache */
const adminHeaders = [
	{ key: "X-Robots-Tag", value: "noindex, nofollow" },
	{ key: "X-Frame-Options", value: "DENY" },
	{ key: "Cache-Control", value: "no-store" },
	{ key: "Referrer-Policy", value: "same-origin" },
	{ key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
	reactStrictMode: true,
	// Embute o CSS no HTML: tira as folhas de estilo do caminho crítico (render-blocking)
	experimental: { inlineCss: true },
	images: {
		formats: ["image/avif", "image/webp"],
		// O otimizador só atende as imagens do conteúdo do CMS e as do próprio
		// código (importadas, em /_next/static/media); qualquer outro caminho dá 400
		localPatterns: [
			{ pathname: "/content/**", search: "" },
			{ pathname: "/_next/static/media/**", search: "" },
		],
	},
	async headers() {
		return [
			{ source: "/keystatic/:path*", headers: adminHeaders },
			{ source: "/api/keystatic/:path*", headers: adminHeaders },
		];
	},
};

export default nextConfig;
