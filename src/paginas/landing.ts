// Moniva — de startpagina: wat de app doet, met de echte cijfers van "veilig te besteden"
import { veiligTeBesteden } from "../berekeningen.ts";
import { formatteerBedrag, huidigeMaand } from "../formatteer.ts";
import { zoek } from "../dom.ts";

/** De som in de kaart rechtsboven: dezelfde berekening als op het overzicht (businessregel 2). */
export function tekenLanding(): void {
  const veilig = veiligTeBesteden(huidigeMaand());
  zoek("#la-veilig", HTMLElement).textContent = formatteerBedrag(veilig.bedrag);
  zoek("#la-saldo", HTMLElement).textContent = formatteerBedrag(veilig.saldo);
  zoek("#la-vastelasten", HTMLElement).textContent = formatteerBedrag(veilig.vasteLasten);
  zoek("#la-sparen", HTMLElement).textContent = formatteerBedrag(veilig.sparen);
}
