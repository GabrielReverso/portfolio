import type { NextConfig } from "next";

const basePath = process.env.NODE_ENV === "development" ? "" : "/portfolio";

const nextConfig: NextConfig = {
	output: "export",
	reactStrictMode: true,
	images: {
		unoptimized: true,
	},
	basePath,
	env: {
		// Exposto ao cliente para montar URLs de arquivos em public/ (ex.: currículo)
		NEXT_PUBLIC_BASE_PATH: basePath,
	},
};

export default nextConfig;
