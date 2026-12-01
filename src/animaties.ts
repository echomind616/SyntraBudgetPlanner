// Moniva — de animaties van de startpagina, met GSAP (dezelfde bibliotheek als de Finestar-template)
// GSAP verandert CSS-eigenschappen stap voor stap. Drie onderdelen:
//   gsap           een animatie maken: gsap.from(element, { vanaf welke waarden })
//   ScrollTrigger  een animatie koppelen aan het scrollen
//   SplitText      een tekst opsplitsen in regels of woorden, om ze apart te animeren
// Alles staat in dit ene bestand. Zonder dit bestand werkt de pagina ook: er beweegt dan gewoon niets.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { formatteerBedrag } from "./formatteer.ts";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Het verloop van een beweging: snel beginnen, zacht uitlopen. */
const ZACHT = "power3.out";

/* ---------- Hero: bij het laden ---------- */

/** De kolomlijnen groeien van boven naar beneden, daarna komen de letters, de titel en de knoppen. */
function heroIntro(): void {
  gsap.from("#la-nav", { y: -24, autoAlpha: 0, duration: 0.8, ease: ZACHT });
  gsap.from(".hero-kolom", { scaleY: 0, transformOrigin: "top", duration: 1, ease: "power3.inOut", stagger: 0.07 });
  gsap.from(".hero-letter", { y: 60, autoAlpha: 0, duration: 1, ease: ZACHT, stagger: 0.07, delay: 0.5 });

  // De titel regel per regel van onder een rand laten opkomen (mask).
  // autoSplit splitst opnieuw als het lettertype geladen is; daarom staat de animatie in onSplit.
  SplitText.create("#la-titel", {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit: (titel) => gsap.from(titel.lines, { yPercent: 100, duration: 1, ease: ZACHT, stagger: 0.12, delay: 0.4 }),
  });
  gsap.from(".hero-na", { y: 24, autoAlpha: 0, duration: 0.8, ease: ZACHT, stagger: 0.12, delay: 0.9 });
}

/** Parallax: tijdens het scrollen schuiven de grote letters om en om naar boven en naar beneden. */
function letterKolommen(): void {
  gsap.to(".hero-letter", {
    yPercent: (index) => (index % 2 === 0 ? -70 : 70),
    ease: "none",
    // scrub: de animatie volgt de scrollpositie, van de bovenkant van de hero tot de hero uit beeld is
    scrollTrigger: { trigger: "#la-hero", start: "top top", end: "bottom top", scrub: true },
  });
}

/* ---------- Tijdens het scrollen ---------- */

/** De grote zin: de woorden worden één voor één helder terwijl je scrolt. */
function statement(): void {
  SplitText.create("#la-statement", {
    type: "words",
    autoSplit: true,
    onSplit: (zin) =>
      gsap.from(zin.words, {
        opacity: 0.15,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: "#la-statement", start: "top 80%", end: "bottom 55%", scrub: true },
      }),
  });
}

/** Elke titel op de startpagina komt regel per regel op zodra ze in beeld komt. */
function titels(): void {
  for (const titel of document.querySelectorAll<HTMLElement>(".onthul-titel")) {
    SplitText.create(titel, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (tekst) => gsap.from(tekst.lines, { yPercent: 100, duration: 0.9, ease: ZACHT, stagger: 0.1, scrollTrigger: { trigger: titel, start: "top 88%", once: true } }),
    });
  }
}

/** Een blok met class onthul: de onderdelen erin schuiven na elkaar in beeld (stagger). */
function onthulBlokken(): void {
  for (const blok of document.querySelectorAll<HTMLElement>(".onthul")) {
    gsap.from(blok.children, { y: 40, autoAlpha: 0, duration: 0.8, ease: ZACHT, stagger: 0.1, scrollTrigger: { trigger: blok, start: "top 85%", once: true } });
  }
}

/** De cijfers tellen op van €0 tot hun waarde. Het bedrag in cent staat in data-cent (zie paginas/landing.ts). */
function telCijfersOp(): void {
  for (const cijfer of document.querySelectorAll<HTMLElement>("#la-cijfers [data-cent]")) {
    ScrollTrigger.create({
      trigger: cijfer,
      start: "top 90%",
      once: true,
      onEnter: () => {
        // GSAP kan ook een gewoon object animeren: bij elke stap schrijven we het bedrag in de pagina
        const teller = { cent: 0 };
        gsap.to(teller, {
          cent: Number(cijfer.dataset.cent),
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => {
            cijfer.textContent = formatteerBedrag(Math.round(teller.cent));
          },
        });
      },
    });
  }
}

/* ---------- Starten ---------- */

/** Eén keer oproepen bij het laden. Vraagt de gebruiker minder beweging, dan gebeurt er niets. */
export function startAnimaties(): void {
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    heroIntro();
    letterKolommen();
    statement();
    titels();
    onthulBlokken();
    telCijfersOp();
  });
}

/** De startpagina was verborgen en is weer zichtbaar: de scrollposities opnieuw laten meten. */
export function ververAnimaties(): void {
  ScrollTrigger.refresh();
}
