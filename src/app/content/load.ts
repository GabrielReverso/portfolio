import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../../keystatic.config";
import { safeUrl } from "@/app/utils/safeUrl";
import { dateValue, sortJourney } from "./journey";
import type { JourneyEntry } from "./journey/types";
import type { SiteContact } from "./contact";

/**
 * Leitura do conteúdo editado no Keystatic (`content/`), no servidor e no
 * build. Conteúdo inválido (data fora do formato, link inseguro) **derruba o
 * build** com o nome do item: a Vercel mantém a versão anterior no ar em vez
 * de publicar algo quebrado.
 */

/** Item da coleção `journey` como o Keystatic entrega (opcionais vêm vazios) */
interface RawJourneyEntry {
	title: string;
	kind: "academic" | "job";
	role: string;
	place: string;
	start: string;
	end: string;
	summary: string;
	details: readonly string[];
	highlights: readonly string[];
	stack: readonly string[];
	links: readonly { label: string; url: string }[];
}

function toJourneyEntry(slug: string, raw: RawJourneyEntry): JourneyEntry {
	const fail = (message: string): never => {
		throw new Error(`Jornada "${slug}": ${message}`);
	};
	const checkDate = (value: string, edge: "start" | "end") => {
		try {
			return dateValue(value, edge);
		} catch (error) {
			return fail(error instanceof Error ? error.message : String(error));
		}
	};

	const start = checkDate(raw.start, "start");
	if (raw.end && checkDate(raw.end, "end") < start) fail("o fim é anterior ao início");

	const links = raw.links.map((link) => {
		const url = safeUrl(link.url);
		return url ? { label: link.label, url } : fail(`link inseguro "${link.url}" (use https:// ou mailto:)`);
	});

	return {
		slug,
		kind: raw.kind,
		title: raw.title,
		role: raw.role,
		place: raw.place || undefined,
		start: raw.start,
		end: raw.end || undefined,
		summary: raw.summary,
		details: raw.details.length ? [...raw.details] : undefined,
		highlights: raw.highlights.length ? [...raw.highlights] : undefined,
		stack: raw.stack.length ? [...raw.stack] : undefined,
		links: links.length ? links : undefined,
	};
}

/** Contato e links do site; lança se algum valor não for seguro ou válido */
export async function loadContact(): Promise<SiteContact> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const raw = await reader.singletons.contact.read();
	if (!raw) throw new Error('Contato: o arquivo "content/contact.yaml" não pôde ser lido');
	const fail = (message: string): never => {
		throw new Error(`Contato: ${message}`);
	};
	const profile = (label: string, value: string) => {
		const url = safeUrl(value);
		return url && url.startsWith("https://") ? url : fail(`${label} "${value}" deve ser um endereço https://`);
	};
	const email = raw.email.trim();
	if (!safeUrl(`mailto:${email}`) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		fail(`e-mail "${raw.email}" inválido`);
	}
	if (!/^\/[^\s]+\.pdf$/.test(raw.resume)) fail(`currículo "${raw.resume}" deve começar com / e terminar em .pdf`);
	return {
		email,
		linkedin: profile("LinkedIn", raw.linkedin),
		github: profile("GitHub", raw.github),
		resume: raw.resume,
	};
}

/** Itens da jornada em ordem de início */
export async function loadJourney(): Promise<JourneyEntry[]> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const slugs = await reader.collections.journey.list();
	const entries = await Promise.all(
		slugs.map(async (slug) => {
			const raw = await reader.collections.journey.read(slug);
			if (!raw) throw new Error(`Jornada "${slug}": o arquivo não pôde ser lido`);
			return toJourneyEntry(slug, raw);
		})
	);
	return sortJourney(entries);
}
