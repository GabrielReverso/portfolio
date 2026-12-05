"use client";

import { useEffect, useRef } from "react";
import { space } from "@/app/utils/space";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shader";

interface Props {
	/** O primeiro quadro foi desenhado: a ilustração estática pode sair */
	onReady: () => void;
	/** Sem WebGL, erro de shader ou GPU lenta: fica a ilustração estática */
	onFail: () => void;
}

/** Quadros medidos no início para decidir se a GPU dá conta */
const PROBE_FRAMES = 60;
/** Média acima disso (≈ abaixo de 30 fps) desliga o efeito */
const SLOW_FRAME_MS = 34;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

/**
 * Buraco negro em WebGL puro (sem three.js): um shader de tela cheia
 * (ver `shader.ts`). Carregado sob demanda pelo `BlackHole`. Resolução
 * limitada (DPR ≤ 1,5), laço de quadros só enquanto está na tela e
 * desistência automática se a GPU não acompanhar. Com mouse, o conjunto
 * acompanha o ponteiro em paralaxe suave.
 */
export default function BlackHoleCanvas({ onReady, onFail }: Props) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const gl = canvas.getContext("webgl", {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false,
			powerPreference: "low-power",
		});
		if (!gl) {
			onFail();
			return;
		}

		const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
		const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
		const program = gl.createProgram();
		if (!vs || !fs || !program) {
			onFail();
			return;
		}
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			onFail();
			return;
		}
		gl.useProgram(program);

		// Um triângulo que cobre a tela inteira
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const position = gl.getAttribLocation(program, "aPosition");
		gl.enableVertexAttribArray(position);
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

		const uResolution = gl.getUniformLocation(program, "uResolution");
		const uTime = gl.getUniformLocation(program, "uTime");
		const uApproach = gl.getUniformLocation(program, "uApproach");
		const uPointer = gl.getUniformLocation(program, "uPointer");

		// Ponteiro: só com mouse/caneta. O alvo é a posição relativa ao centro
		// do canvas; o valor enviado ao shader persegue o alvo devagar.
		const target = { x: 0, y: 0 };
		const pointer = { x: 0, y: 0 };
		const finePointer = window.matchMedia("(pointer: fine)").matches;
		const onPointerMove = (ev: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			const half = Math.min(rect.width, rect.height) / 2 || 1;
			const clamp = (v: number) => Math.max(-1.5, Math.min(1.5, v));
			target.x = clamp((ev.clientX - (rect.left + rect.width / 2)) / half);
			target.y = clamp(-(ev.clientY - (rect.top + rect.height / 2)) / half);
		};
		const onPointerLeave = () => {
			target.x = 0;
			target.y = 0;
		};
		if (finePointer) {
			window.addEventListener("pointermove", onPointerMove, { passive: true });
			document.documentElement.addEventListener("pointerleave", onPointerLeave);
		}

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			const w = Math.round(canvas.clientWidth * dpr);
			const h = Math.round(canvas.clientHeight * dpr);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
				gl.viewport(0, 0, w, h);
			}
		};
		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(canvas);
		resize();

		let frame = 0;
		let running = false;
		let failed = false;
		let ready = false;
		let probe = 0;
		let probeTotal = 0;
		let last = 0;
		const start = performance.now();

		const draw = (now: number) => {
			if (!running) return;
			frame = requestAnimationFrame(draw);

			// Mede os primeiros quadros (ignora o primeiro, que inclui a compilação)
			if (last && probe < PROBE_FRAMES) {
				probeTotal += now - last;
				probe++;
				if (probe === PROBE_FRAMES && probeTotal / PROBE_FRAMES > SLOW_FRAME_MS) {
					failed = true;
					running = false;
					cancelAnimationFrame(frame);
					onFail();
					return;
				}
			}
			last = now;

			gl.uniform2f(uResolution, canvas.width, canvas.height);
			gl.uniform1f(uTime, (now - start) / 1000);
			gl.uniform1f(uApproach, space.singularity);
			pointer.x += (target.x - pointer.x) * 0.05;
			pointer.y += (target.y - pointer.y) * 0.05;
			gl.uniform2f(uPointer, pointer.x, pointer.y);
			gl.drawArrays(gl.TRIANGLES, 0, 3);

			if (!ready) {
				ready = true;
				onReady();
			}
		};

		// Só anima enquanto o canvas está na tela (a aba oculta já pausa o rAF)
		const visibility = new IntersectionObserver(([entry]) => {
			if (failed) return;
			if (entry.isIntersecting && !running) {
				running = true;
				last = 0;
				frame = requestAnimationFrame(draw);
			} else if (!entry.isIntersecting && running) {
				running = false;
				cancelAnimationFrame(frame);
			}
		});
		visibility.observe(canvas);

		return () => {
			running = false;
			cancelAnimationFrame(frame);
			visibility.disconnect();
			window.removeEventListener("pointermove", onPointerMove);
			document.documentElement.removeEventListener("pointerleave", onPointerLeave);
			resizeObserver.disconnect();
			gl.deleteProgram(program);
			gl.deleteShader(vs);
			gl.deleteShader(fs);
			gl.deleteBuffer(buffer);
		};
		// onReady/onFail são estáveis (useCallback no pai)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
}
