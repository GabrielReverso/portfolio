import { collection, config, fields, singleton } from "@keystatic/core";
import { LOGO_LABELS, LOGO_NAMES } from "./src/app/content/technologies/logos";

/** "AAAA" ou "AAAA-MM" (mês de 01 a 12) */
const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
/** Datas opcionais também aceitam vazio (o Keystatic aplica a regra ao texto vazio) */
const DATE_OR_EMPTY = /^(\d{4}(-(0[1-9]|1[0-2]))?)?$/;
const DATE_MESSAGE = "Use AAAA (ex.: 2025) ou AAAA-MM (ex.: 2025-07)";
/** Links do site só podem ser https ou e-mail */
const SAFE_LINK = /^(https:\/\/\S+|mailto:\S+)$/;
/** Perfis (LinkedIn, GitHub): só https */
const HTTPS_LINK = /^https:\/\/\S+$/;
/** Cor em hexadecimal (#RRGGBB) */
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
/** Código de vídeo do YouTube: 11 caracteres */
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const EMAIL =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Logo de tecnologia (escolhido entre os que existem no código) e link do site dela */
const techItem = fields.object({
	logo: fields.select({
		label: "Logo",
		options: LOGO_NAMES.map((name) => ({ label: LOGO_LABELS[name], value: name })),
		defaultValue: "react",
	}),
	link: fields.text({
		label: "Site da tecnologia",
		description: "Endereço completo, começando com https://",
		validation: { isRequired: true, pattern: { regex: HTTPS_LINK, message: "Use um endereço https://" } },
	}),
});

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
				resume: fields.file({
					label: "Currículo (PDF)",
					description: "Envie o PDF (até 5 MB). Um novo envio substitui o anterior.",
					directory: "public",
					publicPath: "/",
					validation: { isRequired: true },
				}),
			},
		}),
		certificates: singleton({
			label: "Certificados",
			path: "content/certificates",
			schema: {
				items: fields.array(
					fields.object({
						image: fields.image({
							label: "Imagem do certificado",
							description: "PNG, JPEG ou WebP, até 2 MB",
							directory: "public/content/certificates",
							publicPath: "/content/certificates/",
							validation: { isRequired: true },
						}),
						description: fields.text({
							label: "Descrição",
							description: 'Ex.: "Curso introdutório de React 18"',
							validation: { isRequired: true },
						}),
					}),
					{
						label: "Certificados",
						description: "A ordem daqui é a ordem no carrossel.",
						itemLabel: (props) => props.fields.description.value,
					}
				),
			},
		}),
		services: singleton({
			label: "O que eu faço",
			path: "content/services",
			schema: {
				items: fields.array(
					fields.object({
						title: fields.text({ label: "Título", validation: { isRequired: true } }),
						icon: fields.select({
							label: "Ícone",
							options: [
								{ label: "Web", value: "web" },
								{ label: "Mobile", value: "mobile" },
								{ label: "Desktop", value: "desktop" },
								{ label: "Software + hardware", value: "hardware" },
							],
							defaultValue: "web",
						}),
						description: fields.text({
							label: "Descrição",
							description: "Uma ou duas frases",
							multiline: true,
							validation: { isRequired: true },
						}),
						stack: fields.array(fields.text({ label: "Tecnologia", validation: { isRequired: true } }), {
							label: "Tecnologias",
							itemLabel: (props) => props.value,
						}),
						projects: fields.array(fields.text({ label: "Projeto", validation: { isRequired: true } }), {
							label: "Projetos que seguiram por este caminho",
							description: 'Aparecem como "Em projetos como…". Pode ficar vazio.',
							itemLabel: (props) => props.value,
						}),
					}),
					{
						label: "Serviços",
						description: "A ordem daqui é a ordem na página; a posição no planeta é calculada sozinha.",
						itemLabel: (props) => props.fields.title.value,
						validation: { length: { min: 1 } },
					}
				),
			},
		}),
		technologies: singleton({
			label: "Tecnologias",
			path: "content/technologies",
			schema: {
				main: fields.array(techItem, {
					label: "Principais (faixa de cima)",
					itemLabel: (props) => LOGO_LABELS[props.fields.logo.value],
					validation: { length: { min: 1 } },
				}),
				others: fields.array(techItem, {
					label: "Outras (duas faixas menores)",
					description: "Cada tecnologia só pode aparecer uma vez no total.",
					itemLabel: (props) => LOGO_LABELS[props.fields.logo.value],
				}),
			},
		}),
	},
	collections: {
		projects: collection({
			label: "Projetos",
			slugField: "name",
			path: "content/projects/*",
			schema: {
				name: fields.slug({ name: { label: "Nome", validation: { isRequired: true } } }),
				order: fields.integer({
					label: "Posição no observatório",
					description: "1 é o primeiro astro visitado pela lente. Não pode repetir entre projetos.",
					validation: { isRequired: true, min: 1 },
				}),
				tagline: fields.text({ label: "Chamada", description: "Uma frase curta", validation: { isRequired: true } }),
				platform: fields.text({ label: "Plataforma", description: 'Ex.: "Web", "Desktop"', validation: { isRequired: true } }),
				stack: fields.array(fields.text({ label: "Tecnologia", validation: { isRequired: true } }), {
					label: "Tecnologias",
					itemLabel: (props) => props.value,
				}),
				team: fields.array(fields.text({ label: "Pessoa", validation: { isRequired: true } }), {
					label: "Equipe",
					itemLabel: (props) => props.value,
				}),
				award: fields.text({ label: "Prêmio ou resultado", description: "Opcional" }),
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
				cover: fields.object(
					{
						image: fields.image({
							label: "Arte do astro",
							description: "PNG, JPEG ou WebP, até 2 MB. Com fundo transparente, marque o recorte.",
							directory: "public/content/projects",
							publicPath: "/content/projects/",
							validation: { isRequired: true },
						}),
						background: fields.text({
							label: "Cor de fundo do disco",
							description: "Código hexadecimal, ex.: #141f29",
							validation: { isRequired: true, pattern: { regex: HEX_COLOR, message: "Use o formato #RRGGBB" } },
						}),
						cutout: fields.checkbox({
							label: "A arte tem fundo transparente e sai do disco no hover",
							defaultValue: false,
						}),
					},
					{ label: "Capa" }
				),
				body: fields.blocks(
					{
						text: {
							label: "Texto",
							itemLabel: (props) => props.fields.paragraphs.elements[0]?.value.slice(0, 50) ?? "Texto",
							schema: fields.object({
								paragraphs: fields.array(
									fields.text({ label: "Parágrafo", multiline: true, validation: { isRequired: true } }),
									{
										label: "Parágrafos",
										description: "Aceita *destaque* e [texto](https://link)",
										itemLabel: (props) => props.value.slice(0, 50),
									}
								),
								list: fields.array(fields.text({ label: "Item", multiline: true, validation: { isRequired: true } }), {
									label: "Lista com marcadores (opcional)",
									itemLabel: (props) => props.value.slice(0, 50),
								}),
								image: fields.image({
									label: "Imagem ao lado do texto (opcional)",
									description: "PNG, JPEG ou WebP, até 2 MB",
									directory: "public/content/projects",
									publicPath: "/content/projects/",
								}),
								imageAlt: fields.text({
									label: "Descrição da imagem",
									description: "Em branco, a imagem é tratada como decorativa (ilustração ou logo)",
								}),
								imageSize: fields.select({
									label: "Tamanho da imagem",
									options: [
										{ label: "Pequena", value: "sm" },
										{ label: "Média", value: "md" },
										{ label: "Grande", value: "lg" },
									],
									defaultValue: "md",
								}),
								imageSide: fields.select({
									label: "Lado da imagem no desktop",
									options: [
										{ label: "Antes do texto", value: "start" },
										{ label: "Depois do texto", value: "end" },
									],
									defaultValue: "start",
								}),
							}),
						},
						gallery: {
							label: "Galeria de imagens",
							itemLabel: (props) => props.fields.alt.value.slice(0, 50) || "Galeria",
							schema: fields.object({
								images: fields.array(
									fields.image({
										label: "Imagem",
										description: "PNG, JPEG ou WebP, até 2 MB",
										directory: "public/content/projects",
										publicPath: "/content/projects/",
										validation: { isRequired: true },
									}),
									{ label: "Imagens", validation: { length: { min: 1 } } }
								),
								alt: fields.text({
									label: "Descrição das capturas",
									description: "Uma frase que vale para todas as imagens",
									validation: { isRequired: true },
								}),
								orientation: fields.select({
									label: "Formato das capturas",
									options: [
										{ label: "Celular (retrato)", value: "portrait" },
										{ label: "Tela larga (paisagem)", value: "landscape" },
									],
									defaultValue: "landscape",
								}),
							}),
						},
						video: {
							label: "Vídeo do YouTube",
							itemLabel: (props) => props.fields.label.value.slice(0, 50) || "Vídeo",
							schema: fields.object({
								youtubeId: fields.text({
									label: "Código do vídeo",
									description: "Os 11 caracteres depois de v= no endereço do YouTube",
									validation: {
										isRequired: true,
										pattern: { regex: YOUTUBE_ID, message: "São 11 letras, números, - ou _" },
									},
								}),
								label: fields.text({
									label: "Texto do botão de play",
									description: 'Ex.: "Assistir ao vídeo do projeto"',
									validation: { isRequired: true },
								}),
							}),
						},
					},
					{ label: "Conteúdo do modal", description: "Os blocos aparecem de cima para baixo." }
				),
			},
		}),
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
