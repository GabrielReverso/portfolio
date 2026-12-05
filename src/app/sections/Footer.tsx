import ExternalLink from "../components/shared/ExternalLink";
import FontelloIcon from "../components/shared/FontelloIcon";

export default function Footer() {
	return (
		<footer className="relative">
			<div className="wrapper border-t border-white/10 pt-12 pb-16 flex flex-col gap-8 lg:flex-row justify-between lg:items-end">
				<div>
					<p className="text-2xl font-bold mb-2">
						Gabriel Reverso Pereira
					</p>
					<p className="text-sm text-slate-400 font-[family-name:var(--font-geist-mono)]">
						&copy; {new Date().getFullYear()} · Todos os direitos reservados
					</p>
				</div>
				<div className="text-sm text-slate-400 font-[family-name:var(--font-geist-mono)]">
					<p className="lg:text-right mb-2">
						Portfólio desenvolvido usando Next.js e Tailwind
					</p>
					<p className="lg:text-right">
						Confira o repositório no{" "}
						<ExternalLink
							href="https://github.com/GabrielReverso/portfolio"
							className="text-cyan-300 underline-offset-4 hover:underline"
						>
							GitHub
							<FontelloIcon
								name={"icon-github-circled"}
								classStyling="text-lg ml-1"
							/>
						</ExternalLink>
					</p>
				</div>
			</div>
		</footer>
	);
}
