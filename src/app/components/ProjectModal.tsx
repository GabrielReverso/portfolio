"use client";

import { YouTubeEmbed } from "@next/third-parties/google";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import Image from "next/image";
import { useEffect, useRef } from "react";
import FontelloIcon from "./shared/FontelloIcon";
import ExternalLink from "./shared/ExternalLink";
import { Project } from "./constellation/project-array";
import { gsap, Flip } from "@/app/utils/gsap";
import useReducedMotion from "@/app/utils/hooks/UseReducedMotion";

interface ModalProps {
	project: Project | null;
	/** Elemento que abriu o modal; o painel "cresce" a partir dele */
	origin: HTMLElement | null;
	onClose: () => void;
}

const LINKEDIN = {
	gabriel: "https://www.linkedin.com/in/gabriel-reverso-pereira",
	gabrielSimoes: "https://www.linkedin.com/in/gabrielsimoest/",
	felipe: "https://www.linkedin.com/in/felipe-granvile-494b75232/",
	otavio: "https://www.linkedin.com/in/otaviormc/",
	vitor: "https://www.linkedin.com/in/vitor-ferraz-marini/",
	antony: "https://www.linkedin.com/in/antony-lampa-a834a32ab/",
};

const CODAP_SHOTS = [
	require("../assets/projects/Codap-1.webp"),
	require("../assets/projects/Codap-2.webp"),
	require("../assets/projects/Codap-4.webp"),
	require("../assets/projects/Codap-5.webp"),
];
const POWERBEAST_SHOTS = [
	require("../assets/projects/powerbeast-2.webp"),
	require("../assets/projects/powerbeast-3.webp"),
];
const CARDAPIUM_SHOTS = [
	require("../assets/projects/Cardapium-1.webp"),
	require("../assets/projects/Cardapium-2.webp"),
];
const ENCICLOPET_SHOTS = [
	require("../assets/projects/Enciclopet-1.webp"),
	require("../assets/projects/Enciclopet-3.webp"),
	require("../assets/projects/Enciclopet-4.webp"),
	require("../assets/projects/Enciclopet-2.webp"),
];

export default function ProjectModal({ project, origin, onClose }: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const morphRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (project && !dialog.open) {
			dialog.showModal();
			document.body.style.overflowY = "hidden";

			if (!reducedMotion && morphRef.current) {
				const tl = gsap.timeline();
				if (origin) {
					// Painel parte do tamanho/posição da estrela clicada
					const fromVars = Flip.fit(morphRef.current, origin, {
						scale: true,
						getVars: true,
					}) as gsap.TweenVars;
					tl.from(morphRef.current, {
						...fromVars,
						duration: 0.7,
						ease: "expo.out",
						clearProps: "transform",
					});
				}
				tl.from(
					contentRef.current,
					{ autoAlpha: 0, y: 16, duration: 0.4, ease: "power2.out" },
					origin ? "-=0.35" : 0
				);
			}
		} else if (!project && dialog.open) {
			dialog.close();
		}
	}, [project, origin, reducedMotion]);

	const handleClose = () => {
		document.body.style.overflowY = "auto";
		onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="project-modal-title"
			onClose={handleClose}
			onClick={(ev) => {
				// Clique fora do painel (na área do próprio dialog) fecha o modal
				if (ev.target === ev.currentTarget) dialogRef.current?.close();
			}}
			className="project-dialog"
		>
			<div
				ref={morphRef}
				className="w-[94%] h-[92%] md:w-[80%] md:h-[85%] max-w-6xl"
			>
				<div className="relative minimalistic animated-shadow flex flex-col w-full h-full rounded-2xl bg-[#0f0c29]">
					<header className="flex items-center justify-between gap-4 px-5 md:px-10 pt-4 pb-3">
						<h2
							id="project-modal-title"
							className="font-bold text-3xl md:text-5xl text-cyan-400"
						>
							{project?.name}
						</h2>
						<button
							type="button"
							onClick={() => dialogRef.current?.close()}
							aria-label="Fechar projeto"
							className="flex items-center justify-center size-12 shrink-0 rounded-xl hover:bg-[#251f57] transition-colors"
						>
							<FontelloIcon
								name={"icon-cancel"}
								classStyling="text-3xl"
							/>
						</button>
					</header>
					<SimpleBar className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
						<div
							ref={contentRef}
							className="flex flex-col px-5 md:px-10 lg:px-24 pb-10 modal"
						>
							{project && <ProjectFacts project={project} />}
							{project && <ProjectBody type={project.type} />}
						</div>
					</SimpleBar>
					<div className="md:hidden p-3 border-t border-[#251f57]">
						<button
							type="button"
							onClick={() => dialogRef.current?.close()}
							className="h-12 w-full rounded-xl text-lg font-bold bg-[#251f57] hover:bg-[#191442] transition-colors"
						>
							Fechar
						</button>
					</div>
				</div>
			</div>
		</dialog>
	);
}

/** Faixa de fatos no topo do modal: o essencial antes do texto corrido */
function ProjectFacts({ project }: { project: Project }) {
	return (
		<dl className="project-facts grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-4 py-5 mb-8 border-y border-[#251f57]">
			<div>
				<dt>Plataforma</dt>
				<dd>{project.platform}</dd>
			</div>
			<div>
				<dt>Stack</dt>
				<dd className="flex flex-wrap gap-1.5">
					{project.stack.map((tech) => (
						<span key={tech} className="fact-chip">
							{tech}
						</span>
					))}
				</dd>
			</div>
			<div>
				<dt>{project.award ? "Resultado" : "Equipe"}</dt>
				<dd>{project.award ?? project.team.join(", ")}</dd>
			</div>
			<div>
				<dt>Links</dt>
				<dd className="flex flex-wrap gap-x-4 gap-y-1">
					{project.links.map((link) => (
						<ExternalLink key={link.url} href={link.url}>
							{link.label}
						</ExternalLink>
					))}
				</dd>
			</div>
		</dl>
	);
}

function ProjectBody({ type }: { type: Project["type"] }) {
	switch (type) {
		case "codap":
			return <CodapModal />;
		case "powerbeast":
			return <PowerBeastModal />;
		case "jira":
			return <JiraModal />;
		case "cardapium":
			return <CardapiumModal />;
		case "enciclopet":
			return <EnciclopetModal />;
		default:
			return null;
	}
}

function CodapModal() {
	return (
		<>
			<div className="flex flex-col-reverse 2xl:flex-row gap-5 2xl:gap-10">
				<Image
					className="self-center h-auto 2xl:h-[500px] w-48 2xl:w-auto rounded-xl"
					src={require("../assets/Cody.webp")}
					alt=""
					loading="lazy"
					aria-hidden
					unoptimized
					style={{ filter: "drop-shadow(0 0 10px #00000070)" }}
				/>
				<div className="flex flex-col md:my-auto">
					<p className="text-lg md:text-2xl mb-5">
						<span className="project">Codap</span> é um aplicativo
						open-source Android desenvolvido em React Native por{" "}
						<ExternalLink href={LINKEDIN.gabriel}>
							Gabriel Reverso Pereira
						</ExternalLink>{" "}
						e{" "}
						<ExternalLink href={LINKEDIN.gabrielSimoes}>
							Gabriel Simões
						</ExternalLink>{" "}
						como proposta para o 14º desafio da engenharia da
						computação na Universidade de Ribeirão Preto (UNAERP),
						conquistando o primeiro lugar no desafio.
					</p>
					<p className="text-lg md:text-2xl mb-5">
						O objetivo do <span className="project">Codap</span> é
						proporcionar uma educação prática em HTML, CSS e
						JavaScript para futuros desenvolvedores web. O aplicativo
						oferece diversas aulas interativas que permitem explorar
						e aprender sobre os fundamentos básicos e avançados do
						desenvolvimento web.
					</p>
					<p className="text-lg md:text-2xl mb-3 break-words">
						Confira o site oficial:{" "}
						<ExternalLink href="https://codap.gabrielsimoesdeveloper.com.br">
							codap.gabrielsimoesdeveloper.com.br
						</ExternalLink>
					</p>
					<p className="text-lg md:text-2xl">
						<ExternalLink href="https://github.com/gabrielsimoest/Codap">
							<FontelloIcon
								name={"icon-github-circled"}
								classStyling="mr-1"
							/>
							Repositório do GitHub
						</ExternalLink>
					</p>
				</div>
			</div>
			<div className="flex flex-col md:flex-wrap md:flex-row items-center md:justify-center gap-10 my-10">
				{CODAP_SHOTS.map((src, n) => (
					<Image
						key={n}
						className="h-auto md:h-[500px] w-60 md:w-auto rounded-xl shadow-lg shadow-black"
						src={src}
						alt="Captura de tela do aplicativo Codap"
						loading="lazy"
						unoptimized
					/>
				))}
			</div>
			<div className="w-full max-w-[700px] self-center mb-10">
				<YouTubeEmbed
					videoid="0AGsBIzTWEE"
					width={700}
					playlabel="Assistir ao vídeo do Codap"
				/>
			</div>
		</>
	);
}

function PowerBeastModal() {
	return (
		<>
			<div className="flex flex-col-reverse 2xl:flex-row gap-5 2xl:gap-10 mb-14">
				<Image
					className="self-center h-auto w-56 lg:w-[400px] 2xl:w-[500px] rounded-xl"
					src={require("../assets/projects/powerbeast-icon.webp")}
					alt=""
					loading="lazy"
					aria-hidden
					unoptimized
					style={{ filter: "drop-shadow(0 0 10px #00000060)" }}
				/>
				<p className="text-lg md:text-2xl my-auto">
					<span className="project">Power Beast</span> é um aplicativo
					de monitoramento e otimização de baterias de notebooks
					dedicado ao público gamer. Desenvolvido inicialmente em Go
					por{" "}
					<ExternalLink href={LINKEDIN.gabriel}>
						Gabriel Reverso Pereira
					</ExternalLink>{" "}
					e{" "}
					<ExternalLink href={LINKEDIN.felipe}>
						Felipe Granvile
					</ExternalLink>{" "}
					como proposta para o 16º desafio da engenharia da computação
					na Universidade de Ribeirão Preto (UNAERP), onde alcançou o
					segundo lugar. Refeito recentemente utilizando React e
					Electron, proporcionando uma interface mais intuitiva e
					agradável aos usuários.
				</p>
			</div>
			<div className="flex flex-col lg:flex-row gap-10 mt-5 mb-16">
				<div className="my-auto">
					<p className="text-lg md:text-2xl">
						Além de um otimizador e um overlay para monitoramento da
						bateria, o menu do{" "}
						<span className="project">Power Beast</span> conta com
						as seguintes informações:
					</p>
					<ul className="text-lg md:text-2xl list-inside list-disc pl-5 pt-5 marker:text-blue-500">
						<li>Porcentagem da bateria</li>
						<li>Vida útil</li>
						<li>Tempo restante</li>
						<li>Estado atual</li>
					</ul>
				</div>
				<Image
					className="self-center h-auto w-full sm:w-[400px] 2xl:w-[700px] rounded-xl shadow-lg shadow-black"
					src={require("../assets/projects/powerbeast-1.webp")}
					alt="Captura de tela do menu principal do Power Beast"
					loading="lazy"
					unoptimized
				/>
			</div>
			<p className="text-lg md:text-2xl">
				Em informações avançadas é possível ver outras informações como:
				capacidade atual, capacidade de projeto, capacidade total e
				voltagem, além de informações da CPU e da memória RAM.
			</p>
			<div className="flex flex-col md:flex-wrap md:flex-row items-center md:justify-center gap-10 mt-10">
				{POWERBEAST_SHOTS.map((src, n) => (
					<Image
						key={n}
						className="h-auto w-[90%] md:w-[45%] rounded-xl shadow-lg shadow-black"
						src={src}
						alt="Captura de tela das informações avançadas do Power Beast"
						loading="lazy"
						unoptimized
					/>
				))}
			</div>
			<p className="my-10 text-lg md:text-2xl">
				Confira o site oficial:{" "}
				<ExternalLink href="https://powerbeast.com.br">
					powerbeast.com.br
				</ExternalLink>
			</p>
		</>
	);
}

function JiraModal() {
	return (
		<>
			<div className="flex flex-col-reverse xl:flex-row gap-10 mb-14">
				<Image
					className="self-center h-auto w-[300px] lg:w-[400px] rounded-xl"
					src={require("../assets/projects/jira-logo.webp")}
					alt=""
					loading="lazy"
					aria-hidden
					unoptimized
					style={{ filter: "drop-shadow(0 0 20px #00000060)" }}
				/>
				<div className="flex flex-col justify-around gap-5">
					<p className="text-lg md:text-2xl">
						<span className="project">J.I.R.A</span> é um
						manipulador robótico com visão computacional, fabricado
						com impressora 3D e motorizado por ESP32. Inicialmente
						desenvolvido por{" "}
						<ExternalLink href={LINKEDIN.otavio}>
							Otávio Ribeiro
						</ExternalLink>
						,{" "}
						<ExternalLink href={LINKEDIN.vitor}>
							Vitor Ferraz Marini
						</ExternalLink>{" "}
						e{" "}
						<ExternalLink href={LINKEDIN.felipe}>
							Felipe Granvile
						</ExternalLink>
						, <span className="project">J.I.R.A</span> é capaz de
						distinguir entre as cores azul, amarelo e vermelho e
						separá-las de acordo com seu algoritmo.
					</p>
					<p className="text-lg md:text-2xl">
						Posteriormente, participei do desenvolvimento de um
						aplicativo multiplataforma utilizando React Native e Expo
						para o <span className="project">J.I.R.A</span>. Este
						aplicativo permite controlar remotamente em tempo real o
						braço robótico, utilizando uma comunicação HTTP com a
						ESP32.
					</p>
				</div>
			</div>
			<div className="w-full max-w-[700px] self-center my-6">
				<YouTubeEmbed
					videoid="wC7iCR1UBZc"
					width={700}
					playlabel="Assistir ao vídeo do J.I.R.A"
				/>
			</div>
		</>
	);
}

function CardapiumModal() {
	return (
		<>
			<div className="flex flex-col mb-14">
				<p className="text-lg md:text-2xl">
					<span className="project">Cardapium</span> é um site
					experimental desenvolvido por{" "}
					<ExternalLink href={LINKEDIN.gabriel}>
						Gabriel Reverso Pereira
					</ExternalLink>{" "}
					e{" "}
					<ExternalLink href={LINKEDIN.felipe}>
						Felipe Granvile
					</ExternalLink>
					. Utilizando Vue.js e Tailwind, o site conta com um servidor
					PHP para simular um cardápio online.
				</p>
				<p className="text-lg md:text-2xl mt-5">
					O site possui código aberto e permite realizar login e
					cadastro. Além disso, os usuários podem efetuar pedidos de
					forma interativa.
				</p>
			</div>
			<div className="flex flex-row flex-wrap justify-center gap-10 mt-4">
				{CARDAPIUM_SHOTS.map((src, n) => (
					<Image
						key={n}
						className="h-auto w-[550px] rounded-xl shadow-lg shadow-black"
						src={src}
						alt="Captura de tela do site Cardapium"
						loading="lazy"
						unoptimized
					/>
				))}
			</div>
			<p className="my-10 text-lg md:text-2xl">
				<ExternalLink href="https://github.com/GabrielReverso/cardapium">
					<FontelloIcon
						name={"icon-github-circled"}
						classStyling="mr-1"
					/>
					Repositório do GitHub
				</ExternalLink>
			</p>
		</>
	);
}

function EnciclopetModal() {
	return (
		<>
			<div className="flex flex-col mb-14">
				<p className="text-lg md:text-2xl">
					<span className="project">Enciclopet</span> é um aplicativo
					guia de raças multiplataforma desenvolvido em React Native e
					Expo por{" "}
					<ExternalLink href={LINKEDIN.gabriel}>
						Gabriel Reverso Pereira
					</ExternalLink>{" "}
					e{" "}
					<ExternalLink href={LINKEDIN.antony}>Antony Lampa</ExternalLink>{" "}
					como proposta para o 18º desafio da engenharia da computação
					na Universidade de Ribeirão Preto (UNAERP), chegando às
					finais do desafio.
				</p>
				<p className="text-lg md:text-2xl mt-5">
					O aplicativo contém mais de 50 raças de cães e gatos para os
					usuários explorarem e descobrirem. Além disso, possui uma
					seção dedicada às doenças mais comuns que os pets podem ter.
				</p>
			</div>
			<div className="flex flex-row flex-wrap justify-center gap-10 mt-4">
				{ENCICLOPET_SHOTS.map((src, n) => (
					<Image
						key={n}
						className="h-[400px] w-auto rounded-xl shadow-lg shadow-black"
						src={src}
						alt="Captura de tela do aplicativo Enciclopet"
						loading="lazy"
						unoptimized
					/>
				))}
			</div>
			<div className="w-full max-w-[700px] self-center my-16">
				<YouTubeEmbed
					videoid="dbHEjlDOqZY"
					width={700}
					playlabel="Assistir ao vídeo do Enciclopet"
				/>
			</div>
		</>
	);
}
