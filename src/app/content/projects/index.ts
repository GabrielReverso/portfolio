import cardapium from "./cardapium";
import codap from "./codap";
import enciclopet from "./enciclopet";
import jira from "./jira";
import powerbeast from "./powerbeast";
import { Project, ProjectEntry } from "./types";

/**
 * Projetos exibidos, na ordem em que a lente do observatório os visita.
 * Para trocar ou acrescentar um projeto, edite esta lista (o código de
 * catálogo e a posição no céu se ajustam sozinhos). O observatório foi
 * pensado para 3 a 6 projetos.
 */
const entries: ProjectEntry[] = [codap, powerbeast, jira, enciclopet, cardapium];

const projects: Project[] = entries.map((entry, i) => ({
	...entry,
	catalog: `GR-${String(i + 1).padStart(2, "0")}`,
}));

export default projects;
export type { Project, ProjectBlock, ProjectEntry, ProjectImage, ProjectLink } from "./types";
