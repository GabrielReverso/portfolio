import { collection, config, fields, singleton } from "@keystatic/core";

/** "AAAA" ou "AAAA-MM" (mês de 01 a 12) */
const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
/** Datas opcionais também aceitam vazio (o Keystatic aplica a regra ao texto vazio) */
const DATE_OR_EMPTY = /^(\d{4}(-(0[1-9]|1[0-2]))?)?$/;
const DATE_MESSAGE = "Use AAAA (ex.: 2025) ou AAAA-MM (ex.: 2025-07)";
/** Links do site só podem ser https ou e-mail */
const SAFE_LINK = /^(https:\/\/\S+|mailto:\S+)$/;
/** Perfis (LinkedIn, GitHub): só https */
const HTTPS_LINK = /^https:\/\/\S+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Caminho público de um PDF na pasta `public/` */
const PDF_PATH = /^\/[^\s]+\.pdf$/;

/**
 * Admin do conteúdo (Keystatic). Em desenvolvimento grava direto nos arquivos
 * locais; em produção entra com o login do GitHub e grava commits no
 * repositório (só quem tem acesso de escrita a ele consegue salvar).
 */
export default config({
	storage:
		process.env.NODE_ENV === "development"
			? { kind: "local" }
			: { kind: "github", repo: "GabrielReverso/portfolio" },
	singletons: {
		contact: singleton({
			label: "Contato e links",
			path: "content/contact",
			schema: {
				email: fields.text({
					label: "E-mail",
					validation: { isRequired: true, pattern: { regex: EMAIL, message: "Use um e-mail válido" } },
				}),
				linkedin: fields.text({
					label: "LinkedIn",
					description: "Endereço completo, começando com https://",
					validation: { isRequired: true, pattern: { regex: HTTPS_LINK, message: "Use um endereço https://" } },
				}),
				github: fields.text({
					label: "GitHub",
					description: "Endereço completo, começando com https://",
					validation: { isRequired: true, pattern: { regex: HTTPS_LINK, message: "Use um endereço https://" } },
				}),
				resume: fields.text({
					label: "Currículo (caminho do PDF)",
					description: "Caminho do arquivo na pasta public, ex.: /curriculo.pdf",
					validation: {
						isRequired: true,
						pattern: { regex: PDF_PATH, message: "Comece com / e termine em .pdf" },
					},
				}),
			},
		}),
	},
	collections: {
		journey: collection({
			label: "Jornada",
			slugField: "title",
			path: "content/journey/*",
			schema: {
				title: fields.slug({ name: { label: "Título", validation: { isRequired: true } } }),
				kind: fields.select({
					label: "Tipo",
					options: [
						{ label: "Formação", value: "academic" },
						{ label: "Trabalho", value: "job" },
					],
					defaultValue: "job",
				}),
				role: fields.text({
					label: "Papel ou título obtido",
					description: 'Ex.: "Bacharel", "Freelancer"',
					validation: { isRequired: true },
				}),
				place: fields.text({ label: "Instituição, empresa ou cliente" }),
				start: fields.text({
					label: "Início",
					description: "AAAA ou AAAA-MM",
					validation: { isRequired: true, pattern: { regex: DATE, message: DATE_MESSAGE } },
				}),
				end: fields.text({
					label: "Fim",
					description: 'AAAA ou AAAA-MM. Em branco = em andamento ("atual")',
					validation: { pattern: { regex: DATE_OR_EMPTY, message: DATE_MESSAGE } },
				}),
				summary: fields.text({
					label: "Resumo do card",
					description: "Uma ou duas frases",
					multiline: true,
					validation: { isRequired: true },
				}),
				details: fields.array(
					fields.text({ label: "Parágrafo", multiline: true, validation: { isRequired: true } }),
					{
						label: "Detalhes (painel Ver mais)",
						description: "Aceita *destaque* e [texto](https://link)",
						itemLabel: (props) => props.value.slice(0, 50),
					}
				),
				highlights: fields.array(
					fields.text({ label: "Destaque", multiline: true, validation: { isRequired: true } }),
					{
						label: "Destaques (painel Ver mais)",
						description: "Aceita *destaque* e [texto](https://link)",
						itemLabel: (props) => props.value.slice(0, 50),
					}
				),
				stack: fields.array(fields.text({ label: "Tecnologia", validation: { isRequired: true } }), {
					label: "Tecnologias",
					itemLabel: (props) => props.value,
				}),
				links: fields.array(
					fields.object({
						label: fields.text({ label: "Texto do link", validation: { isRequired: true } }),
						url: fields.text({
							label: "Endereço",
							description: "Só https:// ou mailto:",
							validation: {
								isRequired: true,
								pattern: { regex: SAFE_LINK, message: "Use um endereço https:// ou mailto:" },
							},
						}),
					}),
					{ label: "Links", itemLabel: (props) => props.fields.label.value }
				),
			},
		}),
	},
});
