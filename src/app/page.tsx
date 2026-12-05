import HomePage from "./HomePage";
import { loadContact, loadJourney, loadServices, loadTechnologies } from "./content/load";

/**
 * Página única. Lê o conteúdo editado no Keystatic (no build) e entrega ao
 * `HomePage`, que concentra o cliente (animações, scroll, céu).
 */
export default async function Page() {
	const [journey, contact, services, technologies] = await Promise.all([
		loadJourney(),
		loadContact(),
		loadServices(),
		loadTechnologies(),
	]);
	return <HomePage journey={journey} contact={contact} services={services} technologies={technologies} />;
}
