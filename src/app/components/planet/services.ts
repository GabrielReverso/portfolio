/**
 * Tipos dos serviços da seção "O que eu faço", um por parada do planeta. Os
 * dados vêm do CMS (`content/services.yaml`, lidos por `loadServices`).
 */
import type { StationPosition } from "../../content/services";

export type ServiceIcon = "web" | "mobile" | "desktop" | "hardware";

/** Posição de uma estação na superfície do planeta, em graus (calculada por `stationFor`) */
export type Station = StationPosition;

export interface Service {
	id: string;
	icon: ServiceIcon;
	title: string;
	description: string;
	stack: string[];
	/** Projetos do portfólio que já seguiram por este caminho */
	projects: string[];
	/** Onde a estação deste serviço fica no planeta */
	station: Station;
}
