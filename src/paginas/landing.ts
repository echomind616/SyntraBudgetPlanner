// Moniva — de startpagina: wat de app doet, met de echte cijfers van "veilig te besteden"
import { veiligTeBesteden } from "../berekeningen.ts";
import { formatteerBedrag, huidigeMaand } from "../formatteer.ts";
import { zoek } from "../dom.ts";

/** De som in de kaart rechtsboven: dezelfde berekening als op het overzicht (businessregel 2). */
export function tekenLanding(): void {
  const veilig = veiligTeBesteden(huidigeMaand());
  toonCijfer("#la-veilig", veilig.bedrag);
  toonCijfer("#la-saldo", veilig.saldo);
  toonCijfer("#la-vastelasten", veilig.vasteLasten);
  toonCijfer("#la-sparen", veilig.sparen);
}

/** Het bedrag tonen, en het ook in cent bewaren in data-cent: daarmee telt de animatie op (animaties.ts). */
function toonCijfer(selector: string, bedragInCent: number): void {
  const element = zoek(selector, HTMLElement);
  element.textContent = formatteerBedrag(bedragInCent);
  element.dataset.cent = String(bedragInCent);
}
