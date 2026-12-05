import EmblaCarousel from "./EmblaCarousel";
import { EmblaOptionsType } from "embla-carousel";
import "./style/embla.css";
import type { Certificate } from "../../content/certificates";

// Sem loop: com poucos certificados, voltar ao primeiro "do nada" confunde
const OPTIONS: EmblaOptionsType = { align: "start" };

const Carousel = ({ slides }: { slides: Certificate[] }) => {
    return <EmblaCarousel slides={slides} options={OPTIONS} />;
};

export default Carousel;
