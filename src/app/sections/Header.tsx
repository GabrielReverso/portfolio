import { useEffect, useState } from "react";
import { isMobile } from "react-device-detect";
import FontelloIcon from "../components/shared/FontelloIcon";
import useHeaderAnchorStore from "../stores/headerAnchorStore";
import ScrollProgress from "../components/ScrollProgress";

const NAV_ITEMS = [
	{ anchor: "home", label: "Home" },
	{ anchor: "about-me", label: "Sobre mim" },
	{ anchor: "services", label: "O que faço" },
	{ anchor: "projects", label: "Projetos" },
	{ anchor: "technologies", label: "Tecnologias" },
	{ anchor: "curriculum", label: "Currículo" },
	{ anchor: "contact", label: "Contato" },
];

export default function Header() {
	const [isMenuVisible, setMenuVisible] = useState(false);
	const [headerTitle, setHeaderTitle] = useState("Gabriel Reverso Pereira");

	useEffect(() => {
		setHeaderTitle(
			isMobile ? "Gabriel Reverso" : "Gabriel Reverso Pereira"
		);
	}, [isMobile]);

	// Esc fecha o menu lateral
	useEffect(() => {
		if (!isMenuVisible) return;
		const onKey = (ev: KeyboardEvent) => {
			if (ev.key === "Escape") setMenuVisible(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isMenuVisible]);

	const activeAnchor = useHeaderAnchorStore((s) => s.activeAnchor);

	const navLinks = (onNavigate?: () => void) =>
		NAV_ITEMS.map((item) => (
			<a
				key={item.anchor}
				href={`#${item.anchor}`}
				onClick={onNavigate}
				aria-current={activeAnchor === item.anchor ? "true" : undefined}
				className={`hover:scale-105 transition-all text-lg font-bold ${
					activeAnchor === item.anchor ? "active-link" : ""
				}`}
			>
				{item.label}
			</a>
		));

	return (
		<>
			<header className="select-none fixed h-20 w-screen top-0 bg-[#0f0c29] shadow-lg shadow-[#0003] z-30">
				<div className="flex flex-row items-center justify-between wrapper">
					<p className="text-xl font-bold">{headerTitle}</p>
					<nav
						id="nav-header"
						aria-label="Seções"
						className="flex-row gap-6"
					>
						{navLinks()}
					</nav>
					<button
						type="button"
						onClick={() => setMenuVisible(true)}
						id="header-menu-button"
						aria-label="Abrir menu"
						aria-expanded={isMenuVisible}
						aria-controls="nav-side"
						className="flex-col justify-center items-center aspect-square h-[60%] rounded-lg bg-[#251f57] shadow-sm shadow-black hover:bg-[#191442] transition-all"
					>
						<span className="w-1/2 h-1 rounded-full bg-[#f0f0f0]"></span>
						<span className="w-1/2 h-1 rounded-full bg-[#f0f0f0] my-1.5"></span>
						<span className="w-1/2 h-1 rounded-full bg-[#f0f0f0]"></span>
					</button>
				</div>
				<ScrollProgress />
			</header>
			<div
				id="menu-wrapper"
				inert={!isMenuVisible}
				className={`select-none w-screen h-screen fixed z-40 flex flex-row ${
					isMenuVisible ? "left-0" : "left-[100%]"
				} transition-all`}
			>
				<div
					onClick={() => setMenuVisible(false)}
					id="touchable-area"
					className="h-full w-full"
				></div>
				<nav
					id="nav-side"
					aria-label="Seções"
					className="flex flex-col bg-[#251f57] w-[500px] max-w-[85vw] h-full"
				>
					<button
						type="button"
						className="m-4 self-end flex items-center justify-center size-12 rounded-xl hover:bg-[#191442] transition-colors"
						onClick={() => setMenuVisible(false)}
						aria-label="Fechar menu"
					>
						<FontelloIcon
							name={"icon-cancel"}
							classStyling="text-4xl text-[#f0f0f0]"
						/>
					</button>
					<div className="flex flex-col gap-6 px-5 pt-5">
						{navLinks(() => setMenuVisible(false))}
					</div>
				</nav>
			</div>
		</>
	);
}
