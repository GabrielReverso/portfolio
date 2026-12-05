import HomePage from "./HomePage";
import { loadContact, loadJourney } from "./content/load";

/**
 * Página única. Lê o conteúdo editado no Keystatic (no build) e entrega ao
 * `HomePage`, que concentra o cliente (animações, scroll, céu).
 */
export default async function Page() {
	const [journey, contact] = await Promise.all([loadJourney(), loadContact()]);
	return <HomePage journey={journey} contact={contact} />;
}
