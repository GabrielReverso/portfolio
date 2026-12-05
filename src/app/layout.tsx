import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./assets/fontello/css/fontello.css";
import { SITE_URL } from "./utils/site";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const viewport: Viewport = {
	colorScheme: "dark",
};

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	alternates: { canonical: "/" },
	title: "Gabriel Reverso - Portfólio",
	description:
		"Gabriel Reverso Pereira, desenvolvedor mobile, web e desktop. Descobra mais em meu portfólio!",
	keywords:
		"gabriel, gabriel reverso, gabriel reverso pereira, gabriel pereira, portfólio, desenvolvedor web, desenvolvedor mobile, desenvolvedor react, desenvolvedor next, desenvolvedor react-native",
	other: {
		"google-site-verification":
			"PUbVH2ESpk-SLcAo0t1Uw-NO-OBWm442Qv7YGwfOsJQ",
	},
	authors: [
		{
			name: "Gabriel Reverso Pereira",
			url: "https://www.linkedin.com/in/gabriel-reverso-pereira/",
		},
	],
	openGraph: {
		locale: "pt-BR",
		type: "website",
		title: "Gabriel Reverso - Portfólio",
		description:
			"Gabriel Reverso Pereira, desenvolvedor mobile, web e desktop. Descobra mais em meu portfólio!",
		siteName: "Portfólio",
		url: SITE_URL,
		images: [
			{
				url: `${SITE_URL}/WebsitePreview.jpg`,
				secureUrl: `${SITE_URL}/WebsitePreview.jpg`,
				alt: "Portfolio Preview",
				type: "image/jpg",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "Gabriel Reverso - Portfólio",
		description:
			"Gabriel Reverso Pereira, desenvolvedor mobile, web e desktop. Descobra mais em meu portfólio!",
		images: [`${SITE_URL}/WebsitePreview.jpg`],
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="pt-BR">
			<head>
				{/* Para trocar o ícone, substitua public/favicon.svg (candidatos em public/favicons/) */}
				<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
				{/* Sem JS, as cenas não montam: mostra a página de imediato */}
				<noscript>
					<style>{`.page-root { opacity: 1 !important; animation: none !important; }`}</style>
				</noscript>
			</head>
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}
			>
				{children}
			</body>
		</html>
	);
}
