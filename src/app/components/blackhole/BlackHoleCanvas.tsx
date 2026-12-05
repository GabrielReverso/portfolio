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
 * desistência automática se a GPU não acompanhar. Com o mouse em cima
 * dele, o conjunto se desloca de leve na direção do cursor e o disco abre
 * ou fecha um pouco com a altura; o eixo nunca gira.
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
		const uNear = gl.getUniformLocation(program, "uNear");
		const uFlow = gl.getUniformLocation(program, "uFlow");
		const uSwirl = gl.getUniformLocation(program, "uSwirl");
		// O fluxo do disco acumula o próprio relógio: acelerar não faz a textura saltar
		let flow = 0;
		let flowAt = 0;

		// Ponteiro: só com mouse/caneta, e só de perto. `near` vai de 0 (cursor
		// fora do buraco negro) a 1 (cursor em cima dele); a posição do cursor
		// só conta na mesma medida. O shader usa a posição para um leve
		// deslocamento (e a altura para abrir/fechar o disco), nunca para girar
		// o eixo. Os valores enviados perseguem o alvo bem devagar.
		const target = { x: 0, y: 0, near: 0 };
		const pointer = { x: 0, y: 0, near: 0 };
		const finePointer = window.matchMedia("(pointer: fine)").matches;
		const smoothstep = (a: number, b: number, v: number) => {
			const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
			return t * t * (3 - 2 * t);
		};
		const onPointerMove = (ev: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			const half = Math.min(rect.width, rect.height) / 2 || 1;
			const dx = (ev.clientX - (rect.left + rect.width / 2)) / half;
			const dy = -(ev.clientY - (rect.top + rect.height / 2)) / half;
			const near = 1 - smoothstep(0.55, 1.1, Math.hypot(dx, dy));
			target.near = near;
			target.x = Math.max(-1, Math.min(1, dx)) * near;
			target.y = Math.max(-1, Math.min(1, dy)) * near;
		};
		const onPointerLeave = () => {
			target.x = 0;
			target.y = 0;
			target.near = 0;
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
			pointer.x += (target.x - pointer.x) * 0.03;
			pointer.y += (target.y - pointer.y) * 0.03;
			pointer.near += (target.near - pointer.near) * 0.03;
			gl.uniform2f(uPointer, pointer.x, pointer.y);
			gl.uniform1f(uNear, pointer.near);
			flow += ((flowAt ? Math.min(now - flowAt, 50) : 0) / 1000) * (1 + 4 * space.swirl);
			flowAt = now;
			gl.uniform1f(uFlow, flow);
			gl.uniform1f(uSwirl, space.swirl);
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
