// Moniva — pagina Vaste lasten: elke maand terug, betalen met één klik
import type { VasteLast } from "../types.ts";
import { bewaar, gegevens, nieuwId } from "../opslag.ts";
import { isBetaald, zoekCategorie } from "../berekeningen.ts";
import { formatteerBedrag, huidigeMaand, naarCent, naarInvoer, vandaag } from "../formatteer.ts";
import { legeRegel, maak, maakKnop, toonFout, toonMelding, vulKeuzelijst, zoek } from "../dom.ts";

const form = zoek("#vl-form", HTMLFormElement);
const veldId = zoek("#vl-id", HTMLInputElement);
const veldNaam = zoek("#vl-naam", HTMLInputElement);
const veldBedrag = zoek("#vl-bedrag", HTMLInputElement);
const veldDag = zoek("#vl-dag", HTMLInputElement);
const veldCategorie = zoek("#vl-categorie", HTMLSelectElement);
const veldRekening = zoek("#vl-rekening", HTMLSelectElement);
const veldActief = zoek("#vl-actief", HTMLInputElement);
const fout = zoek("#vl-fout", HTMLElement);
const knop = zoek("#vl-knop", HTMLButtonElement);
const annuleer = zoek("#vl-annuleer", HTMLButtonElement);
const lijst = zoek("#vl-lijst", HTMLElement);

/**
 * Een vaste last betalen: er komt een uitgave bij met vandaag als datum.
 * Pas dan daalt het saldo, en telt ze niet meer mee als "nog te betalen".
 */
export function betaalVasteLast(id: number): void {
  const vasteLast = gegevens.vasteLasten.find((v) => v.id === id);
  if (!vasteLast || isBetaald(vasteLast, huidigeMaand())) {
    return;
  }
  gegevens.transacties.push({
    id: nieuwId(gegevens.transacties),
    datum: vandaag(),
    omschrijving: vasteLast.naam,
    bedragInCent: vasteLast.bedragInCent,
    categorieId: vasteLast.categorieId,
    rekeningId: vasteLast.rekeningId,
    vasteLastId: vasteLast.id,
  });
  bewaar();
  toonMelding(`${vasteLast.naam} is betaald. 'Veilig te besteden' is opnieuw berekend.`);
}

function maakFormulierLeeg(): void {
  form.reset();
  veldId.value = "";
  veldActief.checked = true;
  zoek("#vl-titel", HTMLElement).textContent = "Nieuwe vaste last";
  knop.textContent = "Toevoegen";
  annuleer.hidden = true;
  toonFout(fout, "");
}

function bewerk(vasteLast: VasteLast): void {
  veldId.value = String(vasteLast.id);
  veldNaam.value = vasteLast.naam;
  veldBedrag.value = naarInvoer(vasteLast.bedragInCent);
  veldDag.value = String(vasteLast.dag);
  veldCategorie.value = String(vasteLast.categorieId);
  veldRekening.value = String(vasteLast.rekeningId);
  veldActief.checked = vasteLast.actief;
  zoek("#vl-titel", HTMLElement).textContent = "Vaste last bewerken";
  knop.textContent = "Wijziging bewaren";
  annuleer.hidden = false;
  veldNaam.focus();
}

function maakRij(vasteLast: VasteLast): HTMLElement {
  const betaald = isBetaald(vasteLast, huidigeMaand());
  const rij = document.createElement("tr");
  if (!vasteLast.actief) {
    rij.className = "opacity-50";
  }
  let status = maak("span", "rounded-full bg-let-op/15 px-3 py-1 text-xs font-bold text-let-op", "Open");
  if (!vasteLast.actief) {
    status = maak("span", "rounded-full bg-paneel-licht px-3 py-1 text-xs font-bold text-grijs", "Inactief");
  } else if (betaald) {
    status = maak("span", "rounded-full bg-goed/10 px-3 py-1 text-xs font-bold text-goed", "Betaald");
  }
  const statusCel = maak("td", "");
  statusCel.append(status);

  const acties = maak("td", "whitespace-nowrap text-right");
  if (vasteLast.actief && !betaald) {
    acties.append(maakKnop("Betaald", "bi-check2", "betaal", String(vasteLast.id), "btn btn-accent btn-klein mr-1"));
  }
  acties.append(maakKnop("", "bi-pencil", "bewerk", String(vasteLast.id), "btn btn-rand btn-klein mr-1"), maakKnop("", "bi-trash", "verwijder", String(vasteLast.id)));

  rij.append(
    maak("td", "text-grijs", `${vasteLast.dag}`),
    maak("td", "font-medium", vasteLast.naam),
    maak("td", "text-right font-semibold whitespace-nowrap", formatteerBedrag(vasteLast.bedragInCent)),
    statusCel,
    acties,
  );
  return rij;
}

function tekenLijst(): void {
  const vasteLasten = [...gegevens.vasteLasten].sort((a, b) => a.dag - b.dag);
  lijst.replaceChildren();
  if (vasteLasten.length === 0) {
    lijst.append(legeRegel("Nog geen vaste lasten.", 5));
  }
  for (const vasteLast of vasteLasten) {
    lijst.append(maakRij(vasteLast));
  }
  const actief = gegevens.vasteLasten.filter((v) => v.actief);
  const perMaand = actief.reduce((totaal, v) => totaal + v.bedragInCent, 0);
  zoek("#vl-samenvatting", HTMLElement).textContent = `${actief.length} actieve vaste lasten · samen ${formatteerBedrag(perMaand)} per maand`;
}

export function tekenVasteLasten(): void {
  const uitgaven = gegevens.categorieen.filter((categorie) => categorie.soort === "uitgave");
  vulKeuzelijst(veldCategorie, uitgaven.map((categorie) => ({ waarde: String(categorie.id), tekst: categorie.naam })), "Kies een categorie");
  vulKeuzelijst(veldRekening, gegevens.rekeningen.map((rekening) => ({ waarde: String(rekening.id), tekst: rekening.naam })), "Kies een rekening");
  tekenLijst();
}

export function startVasteLasten(): void {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const naam = veldNaam.value.trim();
    const bedragInCent = naarCent(veldBedrag.value);
    const dag = Number(veldDag.value);
    const categorieId = Number(veldCategorie.value);
    const rekeningId = Number(veldRekening.value);

    let melding = "";
    if (naam === "") {
      melding = "Geef de vaste last een naam.";
    } else if (!(bedragInCent > 0)) {
      melding = "Vul een bedrag groter dan €0 in.";
    } else if (!Number.isInteger(dag) || dag < 1 || dag > 28) {
      melding = "Kies een dag van 1 tot 28.";
    } else if (zoekCategorie(categorieId)?.soort !== "uitgave") {
      melding = "Kies een uitgavencategorie.";
    } else if (!gegevens.rekeningen.some((rekening) => rekening.id === rekeningId)) {
      melding = "Kies een rekening.";
    }
    toonFout(fout, melding);
    if (melding !== "") {
      return;
    }

    if (veldId.value === "") {
      gegevens.vasteLasten.push({ id: nieuwId(gegevens.vasteLasten), naam, bedragInCent, dag, categorieId, rekeningId, actief: veldActief.checked });
      toonMelding("Vaste last toegevoegd.");
    } else {
      const vasteLast = gegevens.vasteLasten.find((v) => v.id === Number(veldId.value));
      if (vasteLast) {
        vasteLast.naam = naam;
        vasteLast.bedragInCent = bedragInCent;
        vasteLast.dag = dag;
        vasteLast.categorieId = categorieId;
        vasteLast.rekeningId = rekeningId;
        vasteLast.actief = veldActief.checked;
      }
      toonMelding("Vaste last aangepast.");
    }
    bewaar();
    maakFormulierLeeg();
    tekenLijst();
  });

  annuleer.addEventListener("click", maakFormulierLeeg);

  lijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const actieKnop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    const vasteLast = gegevens.vasteLasten.find((v) => v.id === Number(actieKnop?.dataset.id));
    if (!actieKnop || !vasteLast) {
      return;
    }
    if (actieKnop.dataset.actie === "betaal") {
      betaalVasteLast(vasteLast.id);
      tekenLijst();
    } else if (actieKnop.dataset.actie === "bewerk") {
      bewerk(vasteLast);
    } else if (confirm(`Vaste last "${vasteLast.naam}" verwijderen? Betaalde transacties blijven bewaard.`)) {
      gegevens.vasteLasten = gegevens.vasteLasten.filter((v) => v.id !== vasteLast.id);
      // De betalingen blijven, maar verwijzen niet meer naar deze vaste last
      for (const transactie of gegevens.transacties) {
        if (transactie.vasteLastId === vasteLast.id) {
          delete transactie.vasteLastId;
        }
      }
      bewaar();
      maakFormulierLeeg();
      tekenLijst();
      toonMelding("Vaste last verwijderd.");
    }
  });

  maakFormulierLeeg();
}
