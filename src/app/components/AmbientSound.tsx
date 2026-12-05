"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import withBasePath from "@/app/utils/functions/WithBasePath";

/** Volume do fundo: bem baixo, só uma presença (a faixa já é gravada baixa) */
const VOLUME = 0.25;
const FADE_IN = 2.5;
const FADE_OUT = 1.2;
const STORAGE_KEY = "ambient-sound";
/** "Contemplation", de Joth (OpenGameArt, CC0), já preparada para repetir sem emenda */
const TRACK = "/audio/contemplation.mp3";

/**
 * Corta as pontas em silêncio absoluto que o decodificador de MP3 acrescenta
 * (atraso do codificador); sem isso, o loop tem um soluço a cada volta.
 */
function trimPadding(ctx: AudioContext, buffer: AudioBuffer) {
	const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));
	const loud = (i: number) => channels.some((data) => Math.abs(data[i]) > 1e-4);
	let start = 0;
	let end = buffer.length - 1;
	while (start < end && !loud(start)) start++;
	while (end > start && !loud(end)) end--;
	const trimmed = ctx.createBuffer(buffer.numberOfChannels, end - start + 1, buffer.sampleRate);
	channels.forEach((data, c) => trimmed.copyToChannel(data.subarray(start, end + 1), c));
	return trimmed;
}

/**
 * Som ambiente do site: um loop espacial bem baixo, ligado e desligado por
 * um botão pequeno fixo no canto inferior direito. Começa desligado (o
 * navegador só toca som depois de um gesto do visitante) e a faixa só é
 * baixada ao ligar. A escolha fica salva: quem deixou ligado ouve de novo a
 * partir do primeiro clique ou tecla na próxima visita. O som entra e sai
 * devagar e pausa com a aba em segundo plano.
 */
export default function AmbientSound() {
	const [on, setOn] = useState(false);
	const [loading, setLoading] = useState(false);
	const ctxRef = useRef<AudioContext | null>(null);
	const gainRef = useRef<GainNode | null>(null);
	const stopTimer = useRef<number>(0);

	const fadeTo = (value: number, seconds: number) => {
		const ctx = ctxRef.current;
		const gain = gainRef.current?.gain;
		if (!ctx || !gain) return;
		gain.cancelScheduledValues(ctx.currentTime);
		gain.setValueAtTime(gain.value, ctx.currentTime);
		gain.linearRampToValueAtTime(value, ctx.currentTime + seconds);
	};

	const start = useCallback(async () => {
		window.clearTimeout(stopTimer.current);
		setOn(true);
		try {
			if (!ctxRef.current) {
				setLoading(true);
				const ctx = new AudioContext();
				ctxRef.current = ctx;
				const gain = ctx.createGain();
				gain.gain.value = 0;
				gain.connect(ctx.destination);
				gainRef.current = gain;
				const response = await fetch(withBasePath(TRACK));
				const buffer = trimPadding(ctx, await ctx.decodeAudioData(await response.arrayBuffer()));
				const source = ctx.createBufferSource();
				source.buffer = buffer;
				source.loop = true;
				source.connect(gain);
				source.start();
				setLoading(false);
			}
			await ctxRef.current.resume();
			fadeTo(VOLUME, FADE_IN);
		} catch {
			// Sem áudio disponível: o botão volta a "desligado"
			ctxRef.current?.close();
			ctxRef.current = null;
			gainRef.current = null;
			setLoading(false);
			setOn(false);
		}
	}, []);

	const stop = useCallback(() => {
		setOn(false);
		fadeTo(0, FADE_OUT);
		stopTimer.current = window.setTimeout(() => ctxRef.current?.suspend(), FADE_OUT * 1000 + 100);
	}, []);

	const toggle = () => {
		const next = !on;
		localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
		if (next) start();
		else stop();
	};

	// Quem deixou ligado na última visita: volta no primeiro gesto
	useEffect(() => {
		if (localStorage.getItem(STORAGE_KEY) !== "on") return;
		const options = { capture: true } as const;
		const detach = () => {
			window.removeEventListener("pointerdown", resume, options);
			window.removeEventListener("keydown", resume, options);
		};
		function resume(ev: Event) {
			detach();
			// O clique no próprio botão já é tratado por ele
			if ((ev.target as Element | null)?.closest?.("[data-ambient-toggle]")) return;
			if (localStorage.getItem(STORAGE_KEY) === "on") start();
		}
		window.addEventListener("pointerdown", resume, options);
		window.addEventListener("keydown", resume, options);
		return detach;
	}, [start]);

	// Aba em segundo plano: silencia sem desligar
	useEffect(() => {
		const onVisibility = () => {
			const ctx = ctxRef.current;
			if (!ctx || !on) return;
			if (document.hidden) ctx.suspend();
			else ctx.resume();
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => document.removeEventListener("visibilitychange", onVisibility);
	}, [on]);

	useEffect(() => () => void ctxRef.current?.close(), []);

	return (
		<button
			type="button"
			data-ambient-toggle
			onClick={toggle}
			aria-pressed={on}
			aria-busy={loading || undefined}
			aria-label="Som ambiente"
			title={on ? "Desligar som ambiente" : "Ligar som ambiente"}
			className={`fixed bottom-5 right-5 z-30 grid h-11 w-11 place-items-center rounded-full ring-1 ring-inset backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 ${
				on
					? "bg-cyan-400/10 text-cyan-300 ring-cyan-300/40 hover:bg-cyan-400/20"
					: "bg-white/[0.06] text-slate-300 ring-white/15 hover:bg-white/[0.12] hover:ring-white/30"
			}`}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 ${loading ? "animate-pulse" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
				<path d="M4 9.5h3l4.5-4v13L7 14.5H4z" fill="currentColor" fillOpacity="0.15" />
				{on ? (
					<>
						<path d="M15 9.2a4 4 0 0 1 0 5.6" />
						<path d="M17.6 6.8a7.5 7.5 0 0 1 0 10.4" />
					</>
				) : (
					<path d="M15.5 9.5l5 5m0-5l-5 5" />
				)}
			</svg>
		</button>
	);
}
