"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Registro único dos plugins do GSAP usados no projeto
gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, Flip, SplitText);

export { gsap, ScrollTrigger, ScrollSmoother, Flip, SplitText, useGSAP };
