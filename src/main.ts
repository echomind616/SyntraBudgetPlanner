// Moniva — het startpunt: de stijl, het menu en de tabs
import "./style.css";
import { sluitMelding, zoek } from "./dom.ts";
import { startOverzicht, tekenOverzicht } from "./paginas/overzicht.ts";
import { startTransacties, tekenTransacties } from "./paginas/transacties.ts";
import { startBudgetten, tekenBudgetten } from "./paginas/budgetten.ts";
import { startSpaardoelen, tekenSpaardoelen } from "./paginas/spaardoelen.ts";
import { startVasteLasten, tekenVasteLasten } from "./paginas/vastelasten.ts";
import { startRapport, tekenRapport } from "./paginas/rapport.ts";
import { startBeheer, tekenBeheer } from "./paginas/beheer.ts";
import { tekenLanding } from "./paginas/landing.ts";
import { startAnimaties, ververAnimaties } from "./animaties.ts";

/** Bij elke pagina: het id van het paneel en de functie die het tekent. */
const paginas = [
  { id: "overzicht", teken: tekenOverzicht },
  { id: "transacties", teken: tekenTransacties },
  { id: "budgetten", teken: tekenBudgetten },
  { id: "spaardoelen", teken: tekenSpaardoelen },
  { id: "vastelasten", teken: tekenVasteLasten },
  { id: "rapport", teken: tekenRapport },
  { id: "beheer", teken: tekenBeheer },
];

/* ---------- Startpagina of app ----------
   Beide staan in index.html; er is er altijd maar één zichtbaar (attribuut hidden). */

const landing = zoek("#landing", HTMLElement);
const app = zoek("#app", HTMLElement);

function toonLanding(): void {
  tekenLanding();
  app.hidden = true;
  landing.hidden = false;
  window.scrollTo(0, 0);
  ververAnimaties();
}

function toonApp(): void {
  landing.hidden = true;
  app.hidden = false;
}

/* ---------- Het hamburgermenu (Roast & Co. 4.1) ---------- */

const navToggle = zoek("#navToggle", HTMLButtonElement);
const navMenu = zoek("#navMenu", HTMLElement);

navToggle.addEventListener("click", () => {
  const isOpen = !navMenu.classList.toggle("hidden");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

function sluitMenu(): void {
  navMenu.classList.add("hidden");
  navToggle.setAttribute("aria-expanded", "false");
}

/* ---------- De tabs (Roast & Co. 4.2) ---------- */

const tabs = document.querySelectorAll<HTMLButtonElement>('[role="tab"]');

/** Eén paneel tonen, de andere verbergen, en het gekozen paneel opnieuw tekenen. */
function openPagina(id: string): void {
  for (const tab of tabs) {
    const isGekozen = tab.getAttribute("aria-controls") === id;
    tab.setAttribute("aria-selected", String(isGekozen));
    zoek(`#${tab.getAttribute("aria-controls") ?? ""}`, HTMLElement).hidden = !isGekozen;
  }
  // Elke pagina tekent zichzelf opnieuw als je ze opent: zo zijn de cijfers altijd actueel
  paginas.find((pagina) => pagina.id === id)?.teken();
  sluitMenu();
  window.scrollTo(0, 0);
}

for (const tab of tabs) {
  tab.addEventListener("click", (event) => {
    const gekozen = event.currentTarget;
    if (gekozen instanceof HTMLButtonElement) {
      openPagina(gekozen.getAttribute("aria-controls") ?? "overzicht");
    }
  });
}

// Knoppen elders op de pagina die een tab openen, bv. "Open de app" op de startpagina
// of "Transactie toevoegen" op het overzicht
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const knop = event.target.closest<HTMLElement>("[data-open-tab]");
  if (knop) {
    toonApp();
    openPagina(knop.dataset.openTab ?? "overzicht");
  }
});

// Het logo in de zijbalk brengt je terug naar de startpagina
zoek("#naar-landing", HTMLAnchorElement).addEventListener("click", (event) => {
  event.preventDefault();
  toonLanding();
});

zoek("#melding-sluit", HTMLButtonElement).addEventListener("click", sluitMelding);

/* ---------- Starten ---------- */

startOverzicht();
startTransacties();
startBudgetten();
startSpaardoelen();
startVasteLasten();
startRapport();
startBeheer();
openPagina("overzicht");
toonLanding();
startAnimaties();
