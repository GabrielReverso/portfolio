import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../../keystatic.config";
import { safeUrl } from "@/app/utils/safeUrl";
import { dateValue, sortJourney } from "./journey";
import type { JourneyEntry } from "./journey/types";
import type { SiteContact } from "./contact";
import type { Certificate } from "./certificates";
import { readCmsImage, readCmsPdf } from "./files/disk";
import { stationFor } from "./services";
import { sortProjects, withCatalog, type Project, type ProjectBlock, type ProjectEntry } from "./projects";
import { splitRows, type TechItem } from "./technologies";
import { LOGO_NAMES, type LogoName } from "./technologies/logos";
import type { Service, ServiceIcon } from "../components/planet/services";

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
	const resume = await readCmsPdf("public", "/", raw.resume, "Contato, currículo");
	return {
		email,
		linkedin: profile("LinkedIn", raw.linkedin),
		github: profile("GitHub", raw.github),
		resume,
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

const SERVICE_ICONS: readonly ServiceIcon[] = ["web", "mobile", "desktop", "hardware"];

/** Serviços de "O que eu faço", na ordem do admin, já com a posição de cada estação */
export async function loadServices(): Promise<Service[]> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const raw = await reader.singletons.services.read();
	if (!raw) throw new Error('Serviços: o arquivo "content/services.yaml" não pôde ser lido');
	if (raw.items.length === 0) throw new Error("Serviços: cadastre pelo menos um serviço");
	const count = raw.items.length;
	return raw.items.map((item, i) => {
		const fail = (message: string): never => {
			throw new Error(`Serviços, item ${i + 1} "${item.title}": ${message}`);
		};
		if (!item.title.trim()) fail("o título está vazio");
		if (!item.description.trim()) fail("a descrição está vazia");
		const icon = SERVICE_ICONS.find((name) => name === item.icon);
		if (!icon) return fail(`ícone "${item.icon}" não existe`);
		const clean = (field: string, list: readonly string[]) =>
			list.map((text) => (text.trim() ? text : fail(`${field} tem um item vazio`)));
		return {
			id: `s${i + 1}`,
			icon,
			title: item.title,
			description: item.description,
			stack: clean("tecnologias", item.stack),
			projects: clean("projetos", item.projects),
			station: stationFor(i, count),
		};
	});
}

/** Tecnologias da faixa: principais e as secundárias já divididas em faixas */
export async function loadTechnologies(): Promise<{ main: TechItem[]; rows: TechItem[][] }> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const raw = await reader.singletons.technologies.read();
	if (!raw) throw new Error('Tecnologias: o arquivo "content/technologies.yaml" não pôde ser lido');
	if (raw.main.length === 0) throw new Error("Tecnologias: cadastre pelo menos uma tecnologia principal");
	const seen = new Set<string>();
	const convert = (group: "main" | "others", list: readonly { logo: string; link: string }[]): TechItem[] =>
		list.map((item, i) => {
			const fail = (message: string): never => {
				throw new Error(`Tecnologias, ${group} item ${i + 1}: ${message}`);
			};
			const logoName = LOGO_NAMES.find((name): name is LogoName => name === item.logo);
			if (!logoName) return fail(`logo "${item.logo}" não existe`);
			if (seen.has(logoName)) fail(`o logo "${logoName}" aparece mais de uma vez`);
			seen.add(logoName);
			const link = safeUrl(item.link);
			if (!link || !link.startsWith("https://")) return fail(`link "${item.link}" deve ser um endereço https://`);
			return { logoName, link };
		});
	const main = convert("main", raw.main);
	const others = convert("others", raw.others);
	return { main, rows: splitRows(others) };
}

/** Certificados do carrossel, na ordem do admin; sem certificados, a lista é vazia */
export async function loadCertificates(): Promise<Certificate[]> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const raw = await reader.singletons.certificates.read();
	if (!raw) throw new Error('Certificados: o arquivo "content/certificates.yaml" não pôde ser lido');
	return Promise.all(
		raw.items.map(async (item, i) => {
			const where = `Certificados, item ${i + 1} "${item.description}"`;
			if (!item.description.trim()) throw new Error(`${where}: a descrição está vazia`);
			const image = await readCmsImage("public/content/certificates", "/content/certificates/", item.image, where);
			return { image, description: item.description };
		})
	);
}

const PROJECT_IMAGE_DIR = "public/content/projects";
const PROJECT_IMAGE_PREFIX = "/content/projects/";
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** Projetos do observatório, na ordem do campo "Posição", já com o código de catálogo */
export async function loadProjects(): Promise<Project[]> {
	const reader = createReader(process.cwd(), keystaticConfig);
	const slugs = await reader.collections.projects.list();
	if (slugs.length === 0) throw new Error("Projetos: cadastre pelo menos um projeto");
	const entries = await Promise.all(
		slugs.map(async (slug) => {
			const raw = await reader.collections.projects.read(slug);
			if (!raw) throw new Error(`Projeto "${slug}": o arquivo não pôde ser lido`);
			const fail = (message: string): never => {
				throw new Error(`Projeto "${slug}": ${message}`);
			};
			const image = (path: string, field: string) =>
				readCmsImage(PROJECT_IMAGE_DIR, PROJECT_IMAGE_PREFIX, path, `Projeto "${slug}", ${field}`);
			const link = (label: string, url: string) => {
				const safe = safeUrl(url);
				return safe ? { label, url: safe } : fail(`link inseguro "${url}" (use https:// ou mailto:)`);
			};
			if (!raw.name.trim()) fail("o nome está vazio");
			if (!HEX_COLOR.test(raw.cover.background)) fail(`cor de fundo "${raw.cover.background}" deve ser #RRGGBB`);

			const body: ProjectBlock[] = [];
			for (const [n, block] of raw.body.entries()) {
				const field = `bloco ${n + 1}`;
				if (block.discriminant === "text") {
					const v = block.value;
					if (v.paragraphs.length === 0) fail(`${field} (texto) precisa de pelo menos um parágrafo`);
					body.push({
						kind: "text",
						paragraphs: [...v.paragraphs],
						list: v.list.length ? [...v.list] : undefined,
						image: v.image
							? {
									src: await image(v.image, `${field}, imagem`),
									alt: v.imageAlt.trim() || undefined,
									size: v.imageSize,
								}
							: undefined,
						imageSide: v.image ? v.imageSide : undefined,
					});
				} else if (block.discriminant === "gallery") {
					const v = block.value;
					if (v.images.length === 0) fail(`${field} (galeria) precisa de pelo menos uma imagem`);
					body.push({
						kind: "gallery",
						images: await Promise.all(v.images.map((path, k) => image(path, `${field}, imagem ${k + 1}`))),
						alt: v.alt,
						orientation: v.orientation,
					});
				} else {
					const v = block.value;
					if (!YOUTUBE_ID.test(v.youtubeId)) fail(`${field} (vídeo): código "${v.youtubeId}" inválido`);
					body.push({ kind: "video", youtubeId: v.youtubeId, label: v.label });
				}
			}

			const entry: ProjectEntry & { order: number } = {
				slug,
				order: raw.order,
				name: raw.name,
				tagline: raw.tagline,
				platform: raw.platform,
				stack: [...raw.stack],
				team: [...raw.team],
				award: raw.award.trim() || undefined,
				links: raw.links.map((l) => link(l.label, l.url)),
				cover: {
					image: await image(raw.cover.image, "capa"),
					background: raw.cover.background,
					cutout: raw.cover.cutout,
				},
				body,
			};
			return entry;
		})
	);
	return withCatalog(sortProjects(entries)).map(({ order, ...project }) => {
		void order;
		return project;
	});
}
