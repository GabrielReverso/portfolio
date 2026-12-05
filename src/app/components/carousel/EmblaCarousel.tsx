import React from "react";
import { EmblaOptionsType } from "embla-carousel";
import { DotButton, useDotButton } from "./EmblaCarouselDotButton";
import {
	PrevButton,
	NextButton,
	usePrevNextButtons,
} from "./EmblaCarouselArrowButtons";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import ExternalLink from "../shared/ExternalLink";
import type { Certificate } from "../../content/certificates";

type PropType = {
	slides: Certificate[];
	options?: EmblaOptionsType;
};

/**
 * Carrossel de certificados (Embla). Sem autoplay: o visitante avança no
 * próprio ritmo, por arraste, setas ou pontos. Cada certificado abre a
 * imagem em tamanho real em nova aba. Quando todos cabem na tela, os
 * controles somem.
 */
const EmblaCarousel: React.FC<PropType> = ({ slides, options }) => {
	const [emblaRef, emblaApi] = useEmblaCarousel(options);

	const { selectedIndex, scrollSnaps, onDotButtonClick } =
		useDotButton(emblaApi);

	const {
		prevBtnDisabled,
		nextBtnDisabled,
		onPrevButtonClick,
		onNextButtonClick,
	} = usePrevNextButtons(emblaApi);

	return (
		<div className="embla" role="region" aria-roledescription="carrossel" aria-label="Certificados">
			<div className="embla__viewport" ref={emblaRef}>
				<ul className="embla__container">
					{slides.map((certificate, index) => (
						<li
							className="embla__slide"
							key={index}
							aria-roledescription="slide"
							aria-label={`${index + 1} de ${slides.length}`}
						>
							<figure className="certificate-card">
								<ExternalLink
									href={certificate.image.src}
									ariaLabel={`Abrir certificado em tamanho real: ${certificate.description}`}
									className="certificate-card__frame"
								>
									<Image
										className="block w-full h-auto"
										src={certificate.image}
										sizes="(min-width: 1024px) 560px, 100vw"
										alt={`Certificado: ${certificate.description}`}
										loading="lazy"
										draggable={false}
									/>
								</ExternalLink>
								<figcaption className="mt-4 text-base md:text-lg text-slate-300">
									{certificate.description}
								</figcaption>
							</figure>
						</li>
					))}
				</ul>
			</div>

			{scrollSnaps.length > 1 && (
				<div className="embla__controls">
					<div className="embla__buttons">
						<PrevButton
							onClick={onPrevButtonClick}
							disabled={prevBtnDisabled}
							aria-label="Certificado anterior"
						/>
						<NextButton
							onClick={onNextButtonClick}
							disabled={nextBtnDisabled}
							aria-label="Próximo certificado"
						/>
					</div>

					<div className="embla__dots">
						{scrollSnaps.map((_, index) => (
							<DotButton
								key={index}
								onClick={() => onDotButtonClick(index)}
								aria-label={`Ir para o certificado ${index + 1}`}
								aria-current={index === selectedIndex || undefined}
								className={"embla__dot".concat(
									index === selectedIndex ? " embla__dot--selected" : ""
								)}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default EmblaCarousel;
