import HomePage from "./HomePage";
import { loadJourney } from "./content/load";

/**
 * Página única. Lê o conteúdo editado no Keystatic (no build) e entrega ao
 * `HomePage`, que concentra o cliente (animações, scroll, céu).
 */
export default async function Page() {
	const journey = await loadJourney();
	return <HomePage journey={journey} />;
}
