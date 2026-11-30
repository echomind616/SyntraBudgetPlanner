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

/* ---------- Het hamburgermenu (Roast & Co. 4.1) ---------- */

const navToggle = zoek<HTMLButtonElement>("#navToggle");
const navMenu = zoek<HTMLElement>("#navMenu");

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
    zoek<HTMLElement>(`#${tab.getAttribute("aria-controls") ?? ""}`).hidden = !isGekozen;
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

// Knoppen elders op de pagina die een tab openen, bv. "Transactie toevoegen" op het overzicht
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const knop = event.target.closest<HTMLElement>("[data-open-tab]");
  if (knop) {
    openPagina(knop.dataset.openTab ?? "overzicht");
  }
});

zoek<HTMLButtonElement>("#melding-sluit").addEventListener("click", sluitMelding);

/* ---------- Starten ---------- */

startOverzicht();
startTransacties();
startBudgetten();
startSpaardoelen();
startVasteLasten();
startRapport();
startBeheer();
openPagina("overzicht");
