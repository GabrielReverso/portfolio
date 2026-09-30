"use client";

import MainSection from "./sections/MainSection";
import Header from "./sections/Header";
import AboutMe from "./sections/AboutMe";
import Technologies from "./sections/Technologies";
import Projects from "./sections/Projects";
import Curriculum from "./sections/Curriculum";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import SpaceCanvas from "./components/SpaceCanvas";
import SmoothScroll from "./components/SmoothScroll";

export default function Home() {
	return (
		<div className="w-full font-[family-name:var(--font-geist-sans)]">
			<a href="#home" className="skip-link">
				Pular para o conteúdo
			</a>
			{/* Elementos fixos ficam fora do conteúdo que o smoother move */}
			<SpaceCanvas />
			<Header />
			<SmoothScroll>
				<main className="relative z-10 overflow-x-clip">
					<MainSection />
					<AboutMe />
					<Technologies />
					<Projects />
					<Curriculum />
					<Contact />
				</main>
				<Footer />
			</SmoothScroll>
		</div>
	);
}
