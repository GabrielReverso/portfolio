import { gsap, ScrollTrigger } from "./gsap";

/**
 * Suaviza a entrada e a saída de uma cena fixa (pin). Sem isso, o conteúdo
 * vem subindo na velocidade da rolagem, trava de uma vez quando o pin
 * começa e volta a andar de uma vez quando ele acaba.
 *
 * Aqui o conteúdo do palco desacelera ao entrar (ainda sobe `drift` × altura
 * da tela, freando até parar) e acelera ao sair (sai do repouso até a
 * velocidade da rolagem), com a velocidade casada nas duas pontas: o
 * deslocamento é metade do trecho de rolagem e as curvas são quadráticas.
 *
 * Quem se move são os filhos diretos do palco, não o palco: o pin mede e
 * transforma o próprio palco, e o GSAP grava `translate: none` nos elementos
 * que transforma. A entrada usa `y` e a saída `yPercent`, que o GSAP soma
 * no mesmo transform; por isso nenhum filho direto do palco pode ter `y` ou
 * `yPercent` animados por outra cena. O pin deve ser medido num elemento que
 * não se move (ex.: `trigger: section, pin: palco`).
 *
 * Chame dentro de um `gsap.matchMedia()`: as animações são desfeitas junto
 * com o contexto.
 *
 * @param pin ScrollTrigger com pin da cena
 * @param stage elemento fixado
 * @param drift fração da altura da tela percorrida na entrada e na saída
 */
export default function softPin(pin: ScrollTrigger, stage: HTMLElement, drift = 0.08) {
	const content = Array.from(stage.children) as HTMLElement[];
	if (!content.length) return;
	const offset = () => window.innerHeight * drift;

	gsap.fromTo(
		content,
		{ y: () => offset() },
		{
			y: 0,
			ease: "power1.out",
			scrollTrigger: {
				start: () => pin.start,
				end: () => pin.start + offset() * 2,
				scrub: true,
				invalidateOnRefresh: true,
			},
		}
	);

	gsap.fromTo(
		content,
		{ yPercent: 0 },
		{
			yPercent: (_: number, el: HTMLElement) => (-offset() / (el.offsetHeight || 1)) * 100,
			ease: "power1.in",
			immediateRender: false,
			scrollTrigger: {
				start: () => pin.end - offset() * 2,
				end: () => pin.end,
				scrub: true,
				invalidateOnRefresh: true,
			},
		}
	);
}
