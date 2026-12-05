"use client";

import ExternalLink from "./shared/ExternalLink";
import MorphDialog from "./shared/MorphDialog";
import RichText from "./shared/RichText";
import { formatPeriod, JourneyEntry } from "@/app/content/journey";

interface Props {
	entry: JourneyEntry | null;
	/** Card que abriu o painel; o painel "cresce" a partir dele */
	origin: HTMLElement | null;
	onClose: () => void;
}

/**
 * Painel "Ver mais" de um item da jornada: os fatos no topo (período, onde,
 * papel), o texto, os destaques, a stack e os links, tudo vindo de
 * `content/journey`. Blocos vazios não aparecem.
 */
export default function JourneyModal({ entry, origin, onClose }: Props) {
	return (
		<MorphDialog
			open={entry !== null}
			origin={origin}
			title={entry?.title}
			titleId="journey-modal-title"
			closeLabel="Fechar detalhes"
			onClose={onClose}
			size="md"
			contentClassName="flex flex-col gap-8 px-5 md:px-10 pb-10"
		>
			{entry && (
				<>
					<dl className="project-facts grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-4 py-5 border-y border-[#251f57]">
						<div>
							<dt>Período</dt>
							<dd>
								{formatPeriod(entry)}
								{!entry.end && <span className="timeline-card__now">atual</span>}
							</dd>
						</div>
						{entry.place && (
							<div>
								<dt>{entry.kind === "academic" ? "Instituição" : "Onde"}</dt>
								<dd>{entry.place}</dd>
							</div>
						)}
						<div>
							<dt>{entry.kind === "academic" ? "Formação" : "Papel"}</dt>
							<dd>{entry.role}</dd>
						</div>
					</dl>

					{entry.details?.map((paragraph, i) => (
						<p key={i} className="text-lg md:text-xl text-slate-200 leading-relaxed">
							<RichText text={paragraph} />
						</p>
					))}

					{!!entry.highlights?.length && (
						<section aria-labelledby="journey-modal-highlights">
							<h3 id="journey-modal-highlights" className="journey-modal__label">
								Destaques
							</h3>
							<ul className="flex flex-col gap-3 text-lg md:text-xl text-slate-200 list-disc pl-6 marker:text-cyan-400">
								{entry.highlights.map((item) => (
									<li key={item}>
										<RichText text={item} />
									</li>
								))}
							</ul>
						</section>
					)}

					{!!entry.stack?.length && (
						<section aria-labelledby="journey-modal-stack">
							<h3 id="journey-modal-stack" className="journey-modal__label">
								Tecnologias
							</h3>
							<ul className="flex flex-wrap gap-2">
								{entry.stack.map((tech) => (
									<li key={tech} className="fact-chip !text-sm">
										{tech}
									</li>
								))}
							</ul>
						</section>
					)}

					{!!entry.links?.length && (
						<p className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
							{entry.links.map((link) => (
								<ExternalLink key={link.url} href={link.url}>
									{link.label}
								</ExternalLink>
							))}
						</p>
					)}
				</>
			)}
		</MorphDialog>
	);
}
