import type { StaticImageData } from "next/image";

/**
 * Certificado exibido no carrossel de "Minha jornada". Editado no Keystatic
 * (singleton "Certificados", `content/certificates.yaml`) e lido no build por
 * `content/load.ts`; a imagem vem de `public/content/certificates/`.
 */
export interface Certificate {
	image: StaticImageData;
	description: string;
}
