/** Temporário: junta os itens atuais até a jornada migrar para o Keystatic (apagar na migração) */
import automacao from "./automacao";
import engenharia from "./engenharia";
import estagio6p from "./estagio-6p";
import jalCorp from "./jal-corp";
import portfolioPedro from "./portfolio-pedro";
import { sortJourney } from ".";

const journey = sortJourney([automacao, engenharia, jalCorp, portfolioPedro, estagio6p]);

export default journey;
