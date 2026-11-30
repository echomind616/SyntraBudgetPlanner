// Moniva — pagina Transacties: toevoegen, bewerken, verwijderen, zoeken en filteren
import type { Transactie } from "../types.ts";
import { bewaar, gegevens, nieuwId } from "../opslag.ts";
import { budgetStatus, categorieNaam, isInkomen, nieuwsteEerst, zoekBudget, zoekCategorie } from "../berekeningen.ts";
import { formatteerBedrag, formatteerDatum, naarCent, naarInvoer, overEenJaar, vandaag } from "../formatteer.ts";
import { legeRegel, maak, maakKnop, toonFout, toonMelding, vulKeuzelijst, zoek } from "../dom.ts";

const form = zoek("#tx-form", HTMLFormElement);
const veldId = zoek("#tx-id", HTMLInputElement);
const veldOmschrijving = zoek("#tx-omschrijving", HTMLInputElement);
const veldBedrag = zoek("#tx-bedrag", HTMLInputElement);
const veldDatum = zoek("#tx-datum", HTMLInputElement);
const veldCategorie = zoek("#tx-categorie", HTMLSelectElement);
const veldRekening = zoek("#tx-rekening", HTMLSelectElement);
const fout = zoek("#tx-fout", HTMLElement);
const knop = zoek("#tx-knop", HTMLButtonElement);
const annuleer = zoek("#tx-annuleer", HTMLButtonElement);

const zoekVeld = zoek("#tx-zoek", HTMLInputElement);
const filterSoort = zoek("#tx-filter-soort", HTMLSelectElement);
const filterCategorie = zoek("#tx-filter-categorie", HTMLSelectElement);
const filterMaand = zoek("#tx-filter-maand", HTMLInputElement);
const lijst = zoek("#tx-lijst", HTMLElement);

/** De keuzelijsten vullen met de categorieën en rekeningen die nu bestaan. */
function vulKeuzes(): void {
  const categorieen = gegevens.categorieen.map((categorie) => ({ waarde: String(categorie.id), tekst: `${categorie.naam} (${categorie.soort})` }));
  vulKeuzelijst(veldCategorie, categorieen, "Kies een categorie");
  vulKeuzelijst(filterCategorie, categorieen, "Alle categorieën");
  vulKeuzelijst(veldRekening, gegevens.rekeningen.map((rekening) => ({ waarde: String(rekening.id), tekst: rekening.naam })), "Kies een rekening");
}

/** Het formulier terug leeg maken, klaar voor een nieuwe transactie. */
function maakFormulierLeeg(): void {
  form.reset();
  veldId.value = "";
  veldDatum.value = vandaag();
  zoek("#tx-titel", HTMLElement).textContent = "Nieuwe transactie";
  knop.textContent = "Toevoegen";
  annuleer.hidden = true;
  toonFout(fout, "");
}

/** Een bestaande transactie in het formulier zetten om ze te bewerken. */
function bewerk(transactie: Transactie): void {
  veldId.value = String(transactie.id);
  veldOmschrijving.value = transactie.omschrijving;
  veldBedrag.value = naarInvoer(transactie.bedragInCent);
  veldDatum.value = transactie.datum;
  veldCategorie.value = String(transactie.categorieId);
  veldRekening.value = String(transactie.rekeningId);
  zoek("#tx-titel", HTMLElement).textContent = "Transactie bewerken";
  knop.textContent = "Wijziging bewaren";
  annuleer.hidden = false;
  veldOmschrijving.focus();
}

/** Controles die de browser zelf niet doet. Geeft een foutmelding terug, of "" als alles klopt. */
function controleer(omschrijving: string, bedragInCent: number, datum: string, categorieId: number, rekeningId: number): string {
  if (omschrijving === "") {
    return "Geef een omschrijving in.";
  }
  if (!(bedragInCent > 0)) {
    return "Vul een bedrag groter dan €0 in.";
  }
  if (datum > overEenJaar()) {
    return "De datum mag niet meer dan een jaar in de toekomst liggen.";
  }
  if (!zoekCategorie(categorieId)) {
    return "Kies een categorie.";
  }
  if (!gegevens.rekeningen.some((rekening) => rekening.id === rekeningId)) {
    return "Kies een rekening.";
  }
  return "";
}

/** Een rij van de tabel. Tekst van de gebruiker gaat altijd via textContent (in maak). */
function maakRij(transactie: Transactie): HTMLElement {
  const inkomen = isInkomen(transactie);
  const rij = document.createElement("tr");
  rij.append(
    maak("td", "whitespace-nowrap text-grijs", formatteerDatum(transactie.datum)),
    maak("td", "font-medium", transactie.omschrijving),
    maak("td", "text-grijs", categorieNaam(transactie.categorieId)),
    maak("td", `text-right font-semibold whitespace-nowrap ${inkomen ? "text-goed" : ""}`, `${inkomen ? "+" : "-"} ${formatteerBedrag(transactie.bedragInCent)}`),
  );
  const acties = maak("td", "whitespace-nowrap text-right");
  acties.append(maakKnop("", "bi-pencil", "bewerk", String(transactie.id), "btn btn-licht btn-klein mr-1"), maakKnop("", "bi-trash", "verwijder", String(transactie.id)));
  rij.append(acties);
  return rij;
}

/** De lijst tekenen, met de zoekterm en de filters. */
function tekenLijst(): void {
  const zoekterm = zoekVeld.value.trim().toLowerCase();
  const soort = filterSoort.value;
  const categorieId = Number(filterCategorie.value);
  const maand = filterMaand.value;

  const gevonden = gegevens.transacties
    .filter((t) => t.omschrijving.toLowerCase().includes(zoekterm))
    .filter((t) => soort === "" || zoekCategorie(t.categorieId)?.soort === soort)
    .filter((t) => filterCategorie.value === "" || t.categorieId === categorieId)
    .filter((t) => maand === "" || t.datum.startsWith(maand))
    .sort(nieuwsteEerst);

  lijst.replaceChildren();
  if (gevonden.length === 0) {
    lijst.append(legeRegel("Geen transacties gevonden.", 5));
  }
  for (const transactie of gevonden) {
    lijst.append(maakRij(transactie));
  }
  zoek("#tx-aantal", HTMLElement).textContent = `${gevonden.length} transactie(s)`;
}

export function tekenTransacties(): void {
  vulKeuzes();
  if (veldId.value === "") {
    veldDatum.value = veldDatum.value || vandaag();
  }
  tekenLijst();
}

export function startTransacties(): void {
  // Het submit-event komt alleen als de browser alle velden geldig vond (Roast & Co. 4.4)
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const omschrijving = veldOmschrijving.value.trim();
    const bedragInCent = naarCent(veldBedrag.value);
    const categorieId = Number(veldCategorie.value);
    const rekeningId = Number(veldRekening.value);

    const melding = controleer(omschrijving, bedragInCent, veldDatum.value, categorieId, rekeningId);
    toonFout(fout, melding);
    if (melding !== "") {
      return;
    }

    if (veldId.value === "") {
      gegevens.transacties.push({ id: nieuwId(gegevens.transacties), datum: veldDatum.value, omschrijving, bedragInCent, categorieId, rekeningId });
      toonMelding("Transactie toegevoegd.");
    } else {
      const transactie = gegevens.transacties.find((t) => t.id === Number(veldId.value));
      if (transactie) {
        transactie.omschrijving = omschrijving;
        transactie.bedragInCent = bedragInCent;
        transactie.datum = veldDatum.value;
        transactie.categorieId = categorieId;
        transactie.rekeningId = rekeningId;
      }
      toonMelding("Je wijzigingen zijn bewaard.");
    }
    bewaar();

    // Businessregel 1: meteen kijken of het budget van deze categorie in gevaar komt
    const budget = zoekBudget(categorieId, veldDatum.value.slice(0, 7));
    if (budget) {
      const overzicht = budgetStatus(budget);
      if (overzicht.status !== "ok") {
        toonMelding(`${categorieNaam(categorieId)}: ${overzicht.tekst}`, overzicht.status === "bijna" ? "let-op" : "fout");
      }
    }

    maakFormulierLeeg();
    tekenLijst();
  });

  annuleer.addEventListener("click", maakFormulierLeeg);

  // Zoeken tijdens het typen (event input), filters bij elke wijziging (event change)
  zoekVeld.addEventListener("input", tekenLijst);
  filterSoort.addEventListener("change", tekenLijst);
  filterCategorie.addEventListener("change", tekenLijst);
  filterMaand.addEventListener("change", tekenLijst);

  // Event delegation: één luisteraar voor alle knoppen in de tabel
  lijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const actieKnop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    if (!actieKnop) {
      return;
    }
    const transactie = gegevens.transacties.find((t) => t.id === Number(actieKnop.dataset.id));
    if (!transactie) {
      return;
    }
    if (actieKnop.dataset.actie === "bewerk") {
      bewerk(transactie);
    } else if (confirm(`Transactie "${transactie.omschrijving}" verwijderen?`)) {
      gegevens.transacties = gegevens.transacties.filter((t) => t.id !== transactie.id);
      bewaar();
      maakFormulierLeeg();
      tekenLijst();
      toonMelding("Transactie verwijderd.");
    }
  });

  maakFormulierLeeg();
}
