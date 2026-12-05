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
	images: {
		unoptimized: true,
	},
	async headers() {
		return [
			{ source: "/keystatic/:path*", headers: adminHeaders },
			{ source: "/api/keystatic/:path*", headers: adminHeaders },
		];
	},
};

export default nextConfig;
