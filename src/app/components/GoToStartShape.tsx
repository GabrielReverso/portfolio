import { CSSProperties } from "react";
import FontelloIcon from "./shared/FontelloIcon";

interface Props {
	color?: string;
	width?: "sm" | "md" | "lg" | "xl";
	height?: "sm" | "md" | "lg" | "xl";
	zIndex?: number;
	top?: number | string;
	bottom?: number | string;
	left?: number | string;
	right?: number | string;
	href: string;
	label?: string;
}

const sizes = {
	sm: "8em",
	md: "10em",
	lg: "15em",
	xl: "20em",
};

export default function GoToStartShape({
	color = "#000",
	width = "sm",
	height = "sm",
	zIndex = 1,
	top,
	bottom,
	left,
	right,
	href,
	label = "Voltar ao início",
}: Props) {
	let baseStyles = {
		position: "absolute",
		borderRadius: "1em",
		width: sizes[width],
		height: sizes[height],
		backgroundColor: color,
		zIndex: zIndex,
		top: top,
		bottom: bottom,
		left: left,
		right: right,
	} as CSSProperties;

	return (
		<a
			href={href}
			aria-label={label}
			style={baseStyles}
			className="hover:scale-110 transition-all flex flex-col justify-center items-center shadow-lg shadow-[#0004]"
		>
			<FontelloIcon
				name={"icon-up-open"}
				classStyling="text-[3em] md:text-4xl"
			/>
			<span aria-hidden="true" className="text-[1.75em] md:text-xl mt-0 md:mt-3">Home</span>
		</a>
	);
}
