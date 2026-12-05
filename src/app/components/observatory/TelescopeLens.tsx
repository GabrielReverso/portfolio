interface Props {
	className?: string;
	/** Mostra a leitura RA/DEC (só na lente grande do desktop) */
	hud?: boolean;
}

/** Marcas do anel a cada 10°; as de 30° são mais longas */
const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

/**
 * Lente do telescópio do observatório de Projetos, decorativa: anel duplo
 * com marcas a cada 10°, retícula em cruz com o centro vazado e, na lente
 * grande, uma leitura RA/DEC fixa (enfeite de instrumento, não são dados).
 * O tamanho vem de quem usa (`className`); o desenho escala junto.
 */
export default function TelescopeLens({ className = "", hud = false }: Props) {
	return (
		<div aria-hidden="true" className={`telescope-lens pointer-events-none ${className}`}>
			<svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
				<g stroke="#22d3ee" strokeOpacity="0.4" vectorEffect="non-scaling-stroke">
					<circle cx="100" cy="100" r="99" vectorEffect="non-scaling-stroke" />
					<circle cx="100" cy="100" r="94" vectorEffect="non-scaling-stroke" />
					{TICKS.map((deg) => (
						<line
							key={deg}
							x1="100"
							y1={deg % 30 === 0 ? 6 : 1}
							x2="100"
							y2={deg % 30 === 0 ? 12 : 6}
							transform={`rotate(${deg} 100 100)`}
							vectorEffect="non-scaling-stroke"
						/>
					))}
				</g>
				{/* Retícula: cruz com o centro vazado, onde fica o astro (embaixo, a etiqueta e a leitura) */}
				<g stroke="#a5f3fc" strokeOpacity="0.35" vectorEffect="non-scaling-stroke">
					<line x1="22" y1="100" x2="58" y2="100" vectorEffect="non-scaling-stroke" />
					<line x1="142" y1="100" x2="178" y2="100" vectorEffect="non-scaling-stroke" />
					<line x1="100" y1="22" x2="100" y2="46" vectorEffect="non-scaling-stroke" />
				</g>
			</svg>
			{hud && (
				<p className="telescope-lens__hud">
					<span>RA 05h 35m 17s</span>
					<span>DEC −05° 23′ 28″</span>
				</p>
			)}
		</div>
	);
}
