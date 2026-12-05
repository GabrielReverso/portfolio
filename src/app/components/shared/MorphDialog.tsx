"use client";

import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import { ReactNode, useEffect, useRef } from "react";
import FontelloIcon from "./FontelloIcon";
import { gsap, Flip } from "@/app/utils/gsap";
import useReducedMotion from "@/app/utils/hooks/UseReducedMotion";

interface Props {
	/** Aberto enquanto verdadeiro */
	open: boolean;
	/** Elemento que abriu o painel; ele "cresce" a partir dele */
	origin: HTMLElement | null;
	title: ReactNode;
	/** Id do título, para o `aria-labelledby` do dialog */
	titleId: string;
	/** Rótulo acessível do botão de fechar (ex.: "Fechar projeto") */
	closeLabel: string;
	onClose: () => void;
	/** `lg`: quase a tela toda (projetos); `md`: painel de leitura, altura pelo conteúdo */
	size?: "lg" | "md";
	/** Classes do contêiner do conteúdo (padding, gap) */
	contentClassName?: string;
	children: ReactNode;
}

const SIZES = {
	lg: { outer: "w-[94%] h-[92%] md:w-[80%] md:h-[85%] max-w-6xl", inner: "h-full" },
	md: { outer: "w-[94%] md:w-[72%] max-w-3xl", inner: "max-h-[88dvh]" },
};

/**
 * Painel modal com o `<dialog>` nativo (Esc, clique fora e retorno de foco
 * nativos): abre crescendo a partir do elemento clicado (`Flip.fit`), com
 * título, botão de fechar, conteúdo rolável (SimpleBar) e, no celular, um
 * "Fechar" fixo embaixo. Sempre abre com o conteúdo no topo. Base do modal
 * de projetos e do painel da jornada.
 */
export default function MorphDialog({
	open,
	origin,
	title,
	titleId,
	closeLabel,
	onClose,
	size = "lg",
	contentClassName = "",
	children,
}: Props) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const morphRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open && !dialog.open) {
			dialog.showModal();
			// Cada abertura começa do topo (depois de aberto; fechado, o dialog
			// não tem caixa para rolar)
			contentRef.current?.closest(".simplebar-content-wrapper")?.scrollTo(0, 0);
			document.body.style.overflowY = "hidden";

			if (!reducedMotion && morphRef.current) {
				const tl = gsap.timeline();
				if (origin) {
					// O painel parte do tamanho e da posição de quem o abriu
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
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open, origin, reducedMotion]);

	const handleClose = () => {
		document.body.style.overflowY = "auto";
		onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onClose={handleClose}
			onClick={(ev) => {
				// Clique fora do painel (na área do próprio dialog) fecha
				if (ev.target === ev.currentTarget) dialogRef.current?.close();
			}}
			className="project-dialog"
		>
			<div ref={morphRef} className={SIZES[size].outer}>
				<div
					className={`relative minimalistic animated-shadow flex flex-col w-full rounded-2xl bg-[#0f0c29] ${SIZES[size].inner}`}
				>
					<header className="flex items-center justify-between gap-4 px-5 md:px-10 pt-4 pb-3">
						<h2 id={titleId} className="font-bold text-3xl md:text-5xl text-cyan-400">
							{title}
						</h2>
						<button
							type="button"
							onClick={() => dialogRef.current?.close()}
							aria-label={closeLabel}
							className="flex items-center justify-center size-12 shrink-0 rounded-xl hover:bg-[#251f57] transition-colors"
						>
							<FontelloIcon name={"icon-cancel"} classStyling="text-3xl" />
						</button>
					</header>
					<SimpleBar className="project-scroll flex-1 min-h-0">
						<div ref={contentRef} className={`modal ${contentClassName}`}>
							{children}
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
