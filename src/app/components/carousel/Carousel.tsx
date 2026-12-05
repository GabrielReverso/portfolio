import EmblaCarousel from "./EmblaCarousel";
import { EmblaOptionsType } from "embla-carousel";
import "./style/embla.css";
import CertificateArray from "./certificate-array";

// Sem loop: com poucos certificados, voltar ao primeiro "do nada" confunde
const OPTIONS: EmblaOptionsType = { align: "start" };

const Carousel = () => {
    return <EmblaCarousel slides={CertificateArray} options={OPTIONS} />;
};

export default Carousel;
