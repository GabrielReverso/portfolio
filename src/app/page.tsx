import HomePage from "./HomePage";
import {
	loadCertificates,
	loadContact,
	loadJourney,
	loadProjects,
	loadServices,
	loadTechnologies,
} from "./content/load";

/**
 * Página única. Lê o conteúdo editado no Keystatic (no build) e entrega ao
 * `HomePage`, que concentra o cliente (animações, scroll, céu).
 */
export default async function Page() {
	const [journey, contact, services, technologies, certificates, projects] = await Promise.all([
		loadJourney(),
		loadContact(),
		loadServices(),
		loadTechnologies(),
		loadCertificates(),
		loadProjects(),
	]);
	return <HomePage journey={journey} contact={contact} services={services}
			technologies={technologies}
			certificates={certificates}
			projects={projects}
		/>;
}
