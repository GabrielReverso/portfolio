import KeystaticApp from "./keystatic";

/** O admin vive no layout; a página só existe para o roteador aceitar `/keystatic/*` */
export default function KeystaticLayout() {
	return (
		<div style={{ display: "contents", userSelect: "text", WebkitUserSelect: "text" }}>
			<KeystaticApp />
		</div>
	);
}
