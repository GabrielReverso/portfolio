/**
 * Shaders do buraco negro (WebGL 1 / GLSL ES 1.0). Um único triângulo cobre
 * o canvas e todo o desenho acontece no fragment shader, em espaço de tela:
 *
 * - céu procedural desviado pela lente gravitacional (aproximação de lente
 *   pontual: a imagem em `p` vem da fonte em `p − θE²·p/|p|²`, o que forma o
 *   anel de Einstein em volta do horizonte);
 * - horizonte de eventos (disco preto que esconde o céu do SpaceCanvas);
 * - anel de fótons fino e brilhante na borda do horizonte;
 * - disco de acreção inclinado, girando, mais quente perto do centro e mais
 *   claro do lado que se aproxima (Doppler);
 * - o lado de trás do disco, curvado pela gravidade, aparecendo como um arco
 *   por cima do horizonte.
 *
 * O ponteiro (`uPointer`, já suavizado e multiplicado pela proximidade)
 * desloca o conjunto de leve na direção do cursor, em qualquer direção, e a
 * altura abre ou fecha um pouco o disco. O eixo nunca gira. `uNear` é a
 * proximidade (0..1) e aumenta levemente o brilho do disco.
 *
 * A cor sai pré-multiplicada; valores acima do alfa somam luz ao céu de trás
 * (brilho aditivo). Tudo some suavemente na borda do canvas.
 */
export const VERTEX_SHADER = /* glsl */ `
attribute vec2 aPosition;
void main() {
	gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
/** 0 = longe (menor e mais discreto), 1 = chegada (tamanho final) */
uniform float uApproach;
/** Posição suavizada do ponteiro (−1..1, já multiplicada pela proximidade) */
uniform vec2 uPointer;
/** Proximidade suavizada do ponteiro: 0 = longe, 1 = em cima do buraco negro */
uniform float uNear;
/** Relógio do fluxo do disco: anda como uTime e acelera com o buraco de minhoca */
uniform float uFlow;
/** Buraco de minhoca (0 → 1): o disco acelera e brilha mais */
uniform float uSwirl;

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash(i);
	float b = hash(i + vec2(1.0, 0.0));
	float c = hash(i + vec2(0.0, 1.0));
	float d = hash(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

/** Estrelas esparsas numa grade com jitter: pontos nítidos de brilho variado */
float stars(vec2 q) {
	vec2 g = q * 26.0;
	vec2 id = floor(g);
	vec2 f = fract(g) - 0.5;
	float h = hash(id);
	if (h < 0.84) return 0.0;
	vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
	float d = length(f - o * 0.6);
	return smoothstep(0.09, 0.0, d) * (h - 0.84) / 0.16 * 1.4;
}

float peak(float x, float center, float width) {
	float t = (x - center) / width;
	return exp(-t * t);
}

void main() {
	float scale = 0.5 * min(uResolution.x, uResolution.y);
	vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / scale;
	// O conjunto se desloca um pouco na direção do ponteiro
	// Leve deslocamento na direção do cursor (sem girar o eixo)
	p -= uPointer * 0.018;
	float hover = uNear;

	// Leve inclinação do conjunto para não ficar "de frente" demais
	float tilt = -0.2;
	p = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * p;

	float rh = mix(0.16, 0.25, uApproach);
	float r = length(p);
	float edge = smoothstep(1.0, 0.72, r);

	// Céu desviado pela lente
	float thetaE = rh * 1.7;
	vec2 q = p - p * (thetaE * thetaE) / (r * r + 1e-4);
	float sky = stars(q + vec2(uTime * 0.006, 0.0));
	vec3 color = vec3(0.86, 0.94, 1.0) * sky;
	float alpha = sky;

	// Ângulo e Doppler: o lado esquerdo vem em nossa direção (mais claro)
	float doppler = 1.0 - 0.6 * p.x / (r + 1e-3);

	// Disco de acreção visto quase de lado
	float incline = 0.2 + uPointer.y * 0.035;
	vec2 d = vec2(p.x, p.y / incline);
	float dr = length(d);
	float ang = atan(d.y, d.x);
	float rin = rh * 1.4;
	float rout = rh * 3.1;
	float band = smoothstep(rin, rin * 1.2, dr) * smoothstep(rout, rout * 0.5, dr);
	float flow = uFlow * 0.55 / (dr + 0.15);
	float texture = 0.45
		+ 0.4 * noise(vec2(dr * 13.0, ang * 4.0 + flow))
		+ 0.3 * noise(vec2(dr * 31.0, ang * 9.0 + flow * 1.4));
	float heat = smoothstep(rout, rin, dr);
	vec3 diskColor = mix(vec3(0.42, 0.28, 0.95), vec3(0.35, 0.88, 1.0), heat);
	diskColor = mix(diskColor, vec3(1.0), heat * heat * 0.75);
	float diskDoppler = 1.0 - 0.65 * d.x / (dr + 1e-3);
	vec3 disk = diskColor * band * texture * diskDoppler * (0.35 + heat * 1.3) * (1.0 + hover * 0.3) * (1.0 + uSwirl * 0.4);

	// Lado de trás do disco, curvado por cima do horizonte, e um eco fino embaixo
	float sAng = atan(p.y, p.x);
	float arcTexture = 0.6 + 0.4 * noise(vec2(sAng * 6.0 + uFlow * 0.45, r * 18.0));
	float upper = smoothstep(-0.15, 0.7, p.y / (r + 1e-3));
	float arc = peak(r, rh * 1.3, rh * 0.22) * upper * arcTexture * doppler * 1.15;
	float echo = peak(r, rh * 1.09, rh * 0.06) * 0.55 * doppler;
	vec3 arcColor = vec3(0.78, 0.86, 1.0) * (arc + echo);

	// Halo difuso em volta de tudo
	vec3 halo = vec3(0.5, 0.45, 1.0) * peak(r, rh * 1.5, rh * 1.4) * 0.28;

	// Camada de trás: céu, halo, arco e a metade distante do disco
	bool front = p.y < 0.0;
	vec3 back = halo + arcColor + (front ? vec3(0.0) : disk);
	color += back;
	alpha += max(max(back.r, back.g), back.b);

	// Horizonte de eventos: preto opaco, esconde tudo atrás dele
	float horizon = smoothstep(rh, rh * 0.965, r);
	color *= 1.0 - horizon;
	alpha = mix(alpha, 1.0, horizon);

	// Anel de fótons
	float photon = peak(r, rh * 1.015, rh * 0.03) * 0.95 * doppler;
	color += vec3(0.9, 0.97, 1.0) * photon;
	alpha += photon;

	// Metade próxima do disco, por cima do horizonte
	if (front) {
		color += disk;
		alpha += max(max(disk.r, disk.g), disk.b);
	}

	float fade = edge * mix(0.55, 1.0, uApproach);
	alpha = clamp(alpha, 0.0, 1.0) * edge;
	color = clamp(color * fade, 0.0, 1.0);
	gl_FragColor = vec4(color, alpha);
}
`;
