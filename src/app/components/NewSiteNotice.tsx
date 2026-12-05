"use client";

import { useEffect, useRef, useState } from "react";

/** Endereço do portfólio novo: para trocar o destino, edite só esta linha */
const NEW_SITE_URL = "https://gabrielreverso.dev.br";
/** Segundos até levar ao site novo sozinho */
const SECONDS = 10;
/** Quem escolhe ficar não é perguntado de novo durante a sessão */
const STAY_KEY = "old-site-stay";

/**
 * Aviso de que esta é a versão antiga do portfólio, em um `<dialog>` nativo
 * (foco preso, Esc e leitor de tela). Abre ao carregar e leva ao site novo
 * depois de `SECONDS` segundos; "Ficar no antigo" (ou Esc) cancela a contagem.
 * Assim, um link antigo esquecido em algum lugar ainda termina no site certo.
 */
export default function NewSiteNotice() {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [active, setActive] = useState(false);
	const [left, setLeft] = useState(SECONDS);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog || dialog.open || sessionStorage.getItem(STAY_KEY)) return;
		dialog.showModal();
		setActive(true);
	}, []);

	// Rolagem da página travada enquanto o aviso está aberto
	useEffect(() => {
		document.body.style.overflowY = active ? "hidden" : "auto";
	}, [active]);

	useEffect(() => {
		if (!active) return;
		const id = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
		return () => clearInterval(id);
	}, [active]);

	useEffect(() => {
		if (active && left === 0) window.location.replace(NEW_SITE_URL);
	}, [active, left]);

	const stay = () => {
		sessionStorage.setItem(STAY_KEY, "1");
		setActive(false);
		dialogRef.current?.close();
	};

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="new-site-title"
			onClose={stay}
			className="m-auto w-[92%] max-w-lg overflow-visible bg-transparent p-0 text-slate-100 backdrop:bg-[#000b] backdrop:backdrop-blur-sm"
		>
			<div className="minimalistic animated-shadow rounded-2xl bg-[#0f0c29] px-6 py-8 md:px-10">
				<p className="font-[family-name:var(--font-geist-mono)] text-sm font-bold uppercase tracking-widest text-cyan-300">
					Versão antiga
				</p>
				<h2
					id="new-site-title"
					className="mt-2 text-3xl md:text-4xl font-bold text-cyan-400"
				>
					Este é o meu portfólio antigo
				</h2>
				<p className="mt-4 text-lg md:text-xl">
					Repaginei tudo. A versão nova está em:
					<strong className="mt-1 block break-all text-cyan-300">
						{new URL(NEW_SITE_URL).host}
					</strong>
				</p>
				<p className="mt-3 text-base md:text-lg text-slate-300">
					Você será levado para lá em{" "}
					<span className="font-bold tabular-nums text-slate-50">{left}</span> s.
				</p>
				<div className="mt-6 flex flex-col gap-3 sm:flex-row">
					<a
						href={NEW_SITE_URL}
						className="flex h-12 items-center justify-center whitespace-nowrap rounded-xl bg-gradient-to-r from-cyan-700 to-violet-600 px-5 text-lg font-bold text-white transition hover:brightness-90 sm:flex-[1.3]"
					>
						Ir para o novo agora
					</a>
					<button
						type="button"
						onClick={stay}
						className="h-12 whitespace-nowrap rounded-xl bg-[#251f57] px-5 text-lg font-bold transition-colors hover:bg-[#191442] sm:flex-1"
					>
						Ficar no antigo
					</button>
				</div>
			</div>
		</dialog>
	);
}
