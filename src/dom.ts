// Moniva — hulpfuncties voor de DOM (Roast & Co. stap 4 en 7)

/**
 * Een element zoeken en nakijken of het van het verwachte soort is (narrowing met instanceof).
 * Bestaat het niet, of is het een ander soort element, dan een duidelijke fout in de console.
 * Voorbeeld: zoek("#tx-bedrag", HTMLInputElement)
 */
export function zoek<Soort extends Element>(selector: string, soort: new () => Soort): Soort {
  const element = document.querySelector(selector);
  if (!(element instanceof soort)) {
    throw new Error(`Element ${selector} niet gevonden in index.html, of het is geen ${soort.name}`);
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
export function maakKnop(tekst: string, icoon: string, actie: string, id: string, classes = "btn btn-rand btn-klein"): HTMLButtonElement {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = classes;
  knop.dataset.actie = actie;
  knop.dataset.id = id;
  knop.innerHTML = `<i class="bi ${icoon}" aria-hidden="true"></i>`;
  knop.append(tekst);
  return knop;
}

/**
 * Een schakelaar (aan/uit) voor in een lijst. Het is een gewone checkbox met role="switch";
 * het data-attribuut vertelt welke actie en welk id, net als bij maakKnop.
 * De naam is voor schermlezers: er staat geen zichtbare tekst naast.
 */
export function maakSchakelaar(aan: boolean, actie: string, id: string, naam: string): HTMLLabelElement {
  const label = document.createElement("label");
  label.className = "schakelaar";
  const vakje = document.createElement("input");
  vakje.type = "checkbox";
  vakje.setAttribute("role", "switch");
  vakje.setAttribute("aria-label", naam);
  vakje.className = "peer sr-only";
  vakje.checked = aan;
  vakje.dataset.actie = actie;
  vakje.dataset.id = id;
  label.append(vakje, maak("span", "schakelaar-baan"));
  return label;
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

/**
 * Een voortgangsbalk die tot een percentage gevuld is.
 * De vulling groeit zacht van links naar rechts (animatie "vul" in style.css).
 * Geef een Tailwind-class voor de kleur, of een eigen kleur zoals "#285b42".
 */
export function maakBalk(procent: number, kleurClass: string, eigenKleur = ""): HTMLElement {
  const balk = maak("div", "h-2 overflow-hidden rounded-full bg-paneel-licht");
  const vulling = maak("div", `h-full origin-left rounded-full motion-safe:animate-vul ${kleurClass}`);
  vulling.style.width = `${Math.min(procent, 100)}%`;
  if (eigenKleur !== "") {
    vulling.style.backgroundColor = eigenKleur;
  }
  balk.append(vulling);
  return balk;
}

/* ---------- Melding rechtsonder ---------- */

export type MeldingSoort = "goed" | "let-op" | "fout";

const ICONEN = {
  goed: "bi bi-check-circle-fill text-accent",
  "let-op": "bi bi-exclamation-triangle-fill text-let-op",
  fout: "bi bi-x-octagon-fill text-fout",
} as const;

export function toonMelding(tekst: string, soort: MeldingSoort = "goed"): void {
  zoek("#melding-tekst", HTMLElement).textContent = tekst;
  zoek("#melding-icoon", HTMLElement).className = ICONEN[soort];
  zoek("#melding", HTMLElement).hidden = false;
}

export function sluitMelding(): void {
  zoek("#melding", HTMLElement).hidden = true;
}
