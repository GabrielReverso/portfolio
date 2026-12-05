"use client";

import MainSection from "./sections/MainSection";
import Header from "./sections/Header";
import AboutMe from "./sections/AboutMe";
import Services from "./sections/Services";
import Technologies from "./sections/Technologies";
import Projects from "./sections/Projects";
import Journey from "./sections/Journey";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import type { JourneyEntry } from "./content/journey";
import type { SiteContact } from "./content/contact";
import SpaceCanvas from "./components/SpaceCanvas";
import SmoothScroll from "./components/SmoothScroll";
import AmbientSound from "./components/AmbientSound";
import { useEffect } from "react";

interface Props {
	/** Itens da jornada, lidos do CMS no servidor (`content/journey`) */
	journey: JourneyEntry[];
	/** E-mail, perfis e currículo, lidos do CMS no servidor (`content/contact`) */
	contact: SiteContact;
}

export default function HomePage({ journey, contact }: Props) {
	// Os efeitos das seções rodam antes deste: com as cenas montadas e o céu
	// já desenhado (um quadro depois), a página pode aparecer sem o "flash"
	// do HTML cru (Sobre mim sobreposto ao hero, fundo sem estrelas)
	useEffect(() => {
		const frame = requestAnimationFrame(() =>
			document.documentElement.classList.add("scenes-ready")
		);
		return () => cancelAnimationFrame(frame);
	}, []);

	return (
		<div className="page-root w-full font-[family-name:var(--font-geist-sans)]">
			<a href="#home" className="skip-link">
				Pular para o conteúdo
			</a>
			{/* Elementos fixos ficam fora do conteúdo que o smoother move */}
			<SpaceCanvas />
			<Header />
			<AmbientSound />
			<SmoothScroll>
				<main className="relative z-10 overflow-x-clip">
					<MainSection contact={contact} />
					<AboutMe contact={contact} />
					<Services />
					<Projects contact={contact} />
					<Technologies />
					<Journey entries={journey} />
					<Contact contact={contact} />
				</main>
				<Footer />
			</SmoothScroll>
		</div>
	);
}
