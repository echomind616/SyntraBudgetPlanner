// Moniva — hulpfuncties voor de DOM (Roast & Co. stap 4 en 7)

/** Een element zoeken; bestaat het niet, dan een duidelijke fout in de console. */
export function zoek<Soort extends Element>(selector: string): Soort {
  const element = document.querySelector<Soort>(selector);
  if (!element) {
    throw new Error(`Element ${selector} niet gevonden in index.html`);
  }
  return element;
}

/** Een nieuw element met classes en (optioneel) tekst. Tekst gaat altijd via textContent. */
export function maak(tag: string, classes: string, tekst = ""): HTMLElement {
  const element = document.createElement(tag);
  element.className = classes;
  element.textContent = tekst;
  return element;
}

/** Een kleine knop met een icoon; het data-attribuut vertelt welke actie en welk id. */
export function maakKnop(tekst: string, icoon: string, actie: string, id: string, classes = "btn btn-licht btn-klein"): HTMLButtonElement {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = classes;
  knop.dataset.actie = actie;
  knop.dataset.id = id;
  knop.innerHTML = `<i class="bi ${icoon}" aria-hidden="true"></i>`;
  knop.append(tekst);
  return knop;
}

/** Een keuzelijst vullen met opties (value en tekst). */
export function vulKeuzelijst(select: HTMLSelectElement, opties: { waarde: string; tekst: string }[], eersteOptie: string): void {
  const gekozen = select.value;
  select.replaceChildren();
  const leeg = document.createElement("option");
  leeg.value = "";
  leeg.textContent = eersteOptie;
  select.append(leeg);
  for (const optie of opties) {
    const element = document.createElement("option");
    element.value = optie.waarde;
    element.textContent = optie.tekst;
    select.append(element);
  }
  select.value = gekozen;
}

/** Een foutmelding onder een formulier tonen of verbergen. */
export function toonFout(element: HTMLElement, tekst: string): void {
  element.textContent = tekst;
  element.hidden = tekst === "";
}

/** Een lege regel in een lijst of tabel, als er niets te tonen is. */
export function legeRegel(tekst: string, kolommen = 0): HTMLElement {
  if (kolommen > 0) {
    const rij = document.createElement("tr");
    const cel = maak("td", "py-6 text-center text-grijs", tekst);
    cel.setAttribute("colspan", String(kolommen));
    rij.append(cel);
    return rij;
  }
  return maak("li", "py-4 text-grijs", tekst);
}

/* ---------- Melding rechtsonder ---------- */

export type MeldingSoort = "goed" | "let-op" | "fout";

const ICONEN = {
  goed: "bi bi-check-circle-fill text-lime",
  "let-op": "bi bi-exclamation-triangle-fill text-yellow-300",
  fout: "bi bi-x-octagon-fill text-red-400",
} as const;

export function toonMelding(tekst: string, soort: MeldingSoort = "goed"): void {
  zoek<HTMLElement>("#melding-tekst").textContent = tekst;
  zoek<HTMLElement>("#melding-icoon").className = ICONEN[soort];
  zoek<HTMLElement>("#melding").hidden = false;
}

export function sluitMelding(): void {
  zoek<HTMLElement>("#melding").hidden = true;
}
