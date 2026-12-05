/**
 * Contato e links do site, editados no Keystatic (singleton "Contato e
 * links", `content/contact.yaml`) e lidos no build por `content/load.ts`.
 * Aparecem no hero e na seção Contato.
 */
export interface SiteContact {
	/** Endereço de e-mail (o `mailto:` é montado a partir dele) */
	email: string;
	/** Perfil do LinkedIn, `https://…` */
	linkedin: string;
	/** Perfil do GitHub, `https://…` */
	github: string;
	/** Caminho público do currículo em PDF (`public/`, conferido no build) */
	resume: string;
}
