// Moniva — pagina Beheer: categorieën, rekeningen en de demogegevens
import type { RekeningType, Soort } from "../types.ts";
import { bewaar, gegevens, herstelDemo, nieuwId, wisAlles } from "../opslag.ts";
import { rekeningSaldo } from "../berekeningen.ts";
import { formatteerBedrag, formatteerMaand, naarCent, naarInvoer } from "../formatteer.ts";
import { maak, maakKnop, toonFout, toonMelding, zoek } from "../dom.ts";

/* ---------- Gebruik tellen: gedeeld door categorieën en rekeningen ---------- */

/** Eén telling: hoe vaak iets gebruikt wordt, met het woord in enkelvoud en meervoud. */
interface Telling {
  aantal: number;
  enkelvoud: string;
  meervoud: string;
  extra: string; // komt achter de tekst, bv. de maanden van de budgetten
}

function totaalGebruik(tellingen: Telling[]): number {
  return tellingen.reduce((totaal, telling) => totaal + telling.aantal, 0);
}

/** Bv. "12 transacties, 2 budgetten (oktober 2026, november 2026)". Wat 0 keer voorkomt, valt weg. */
function gebruikTekst(tellingen: Telling[]): string {
  return tellingen
    .filter((telling) => telling.aantal > 0)
    .map((telling) => `${telling.aantal} ${telling.aantal === 1 ? telling.enkelvoud : telling.meervoud}${telling.extra}`)
    .join(", ");
}

/** Verwijderen mag alleen als niets er nog naar verwijst; daarna vragen we om bevestiging. */
function magWeg(naam: string, tellingen: Telling[], vraag: string): boolean {
  if (totaalGebruik(tellingen) > 0) {
    toonMelding(`"${naam}" wordt nog gebruikt in ${gebruikTekst(tellingen)}. Verwijder die eerst.`, "fout");
    return false;
  }
  return confirm(vraag);
}

/* ---------- Categorieën ---------- */

const caForm = zoek("#ca-form", HTMLFormElement);
const caId = zoek("#ca-id", HTMLInputElement);
const caNaam = zoek("#ca-naam", HTMLInputElement);
const caSoort = zoek("#ca-soort", HTMLSelectElement);
const caKleur = zoek("#ca-kleur", HTMLInputElement);
const caKnop = zoek("#ca-knop", HTMLButtonElement);
const caFout = zoek("#ca-fout", HTMLElement);
const caLijst = zoek("#ca-lijst", HTMLElement);

/** Waar wordt een categorie nog gebruikt? Zolang dat zo is, mag ze niet weg (zoals een vreemde sleutel). */
function gebruikVanCategorie(id: number): Telling[] {
  const budgetten = gegevens.budgetten.filter((b) => b.categorieId === id);
  // De maanden erbij, want de pagina Budgetten toont maar één maand tegelijk
  const maanden = budgetten.map((b) => b.maand).sort().map(formatteerMaand);
  return [
    { aantal: gegevens.transacties.filter((t) => t.categorieId === id).length, enkelvoud: "transactie", meervoud: "transacties", extra: "" },
    { aantal: budgetten.length, enkelvoud: "budget", meervoud: "budgetten", extra: ` (${maanden.join(", ")})` },
    { aantal: gegevens.vasteLasten.filter((v) => v.categorieId === id).length, enkelvoud: "vaste last", meervoud: "vaste lasten", extra: "" },
  ];
}

function isSoort(waarde: string): waarde is Soort {
  return waarde === "inkomen" || waarde === "uitgave";
}

function tekenCategorieen(): void {
  caLijst.replaceChildren();
  for (const categorie of gegevens.categorieen) {
    const li = maak("li", "flex items-center gap-3 py-2");
    const bolletje = maak("span", "size-4 shrink-0 rounded-full");
    bolletje.style.backgroundColor = categorie.kleur;
    const waar = gebruikTekst(gebruikVanCategorie(categorie.id));
    const tekst = maak("div", "min-w-0 flex-1");
    tekst.append(maak("p", "font-medium", categorie.naam), maak("p", "text-xs text-grijs", `${categorie.soort} · ${waar === "" ? "niet gebruikt" : waar}`));
    li.append(bolletje, tekst, maakKnop("", "bi-pencil", "bewerk", String(categorie.id)), maakKnop("", "bi-trash", "verwijder", String(categorie.id)));
    caLijst.append(li);
  }
}

function caLeeg(): void {
  caForm.reset();
  caId.value = "";
  caKnop.textContent = "Toevoegen";
  toonFout(caFout, "");
}

/* ---------- Rekeningen ---------- */

const reForm = zoek("#re-form", HTMLFormElement);
const reId = zoek("#re-id", HTMLInputElement);
const reNaam = zoek("#re-naam", HTMLInputElement);
const reType = zoek("#re-type", HTMLSelectElement);
const reBegin = zoek("#re-begin", HTMLInputElement);
const reKnop = zoek("#re-knop", HTMLButtonElement);
const reFout = zoek("#re-fout", HTMLElement);
const reLijst = zoek("#re-lijst", HTMLElement);

/** Waar wordt een rekening nog gebruikt? */
function gebruikVanRekening(id: number): Telling[] {
  return [
    { aantal: gegevens.transacties.filter((t) => t.rekeningId === id).length, enkelvoud: "transactie", meervoud: "transacties", extra: "" },
    { aantal: gegevens.spaarbijdragen.filter((b) => b.rekeningId === id).length, enkelvoud: "spaarbijdrage", meervoud: "spaarbijdragen", extra: "" },
    { aantal: gegevens.vasteLasten.filter((v) => v.rekeningId === id).length, enkelvoud: "vaste last", meervoud: "vaste lasten", extra: "" },
  ];
}

function isRekeningType(waarde: string): waarde is RekeningType {
  return waarde === "betaalrekening" || waarde === "cash";
}

function tekenRekeningen(): void {
  reLijst.replaceChildren();
  for (const rekening of gegevens.rekeningen) {
    const li = maak("li", "flex items-center gap-3 py-2");
    const icoon = maak("i", `bi ${rekening.type === "cash" ? "bi-cash-coin" : "bi-credit-card"} text-xl text-accent`);
    icoon.setAttribute("aria-hidden", "true");
    const tekst = maak("div", "min-w-0 flex-1");
    tekst.append(maak("p", "font-medium", rekening.naam), maak("p", "text-xs text-grijs", `${rekening.type} · beginsaldo ${formatteerBedrag(rekening.beginsaldoInCent)}`));
    li.append(icoon, tekst, maak("span", "font-semibold", formatteerBedrag(rekeningSaldo(rekening.id))), maakKnop("", "bi-pencil", "bewerk", String(rekening.id)), maakKnop("", "bi-trash", "verwijder", String(rekening.id)));
    reLijst.append(li);
  }
}

function reLeeg(): void {
  reForm.reset();
  reId.value = "";
  reKnop.textContent = "Toevoegen";
  toonFout(reFout, "");
}

export function tekenBeheer(): void {
  tekenCategorieen();
  tekenRekeningen();
}

export function startBeheer(): void {
  caForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const naam = caNaam.value.trim();
    const soort = caSoort.value;
    const id = Number(caId.value);
    const bestaatAl = gegevens.categorieen.some((c) => c.naam.toLowerCase() === naam.toLowerCase() && c.id !== id);

    let melding = "";
    if (naam === "") {
      melding = "Geef de categorie een naam.";
    } else if (bestaatAl) {
      melding = "Deze categorie bestaat al.";
    } else if (!isSoort(soort)) {
      melding = "Kies inkomen of uitgave.";
    }
    toonFout(caFout, melding);
    if (melding !== "" || !isSoort(soort)) {
      return;
    }

    if (caId.value === "") {
      gegevens.categorieen.push({ id: nieuwId(gegevens.categorieen), naam, soort, kleur: caKleur.value });
      toonMelding("Categorie toegevoegd.");
    } else {
      const categorie = gegevens.categorieen.find((c) => c.id === id);
      if (categorie && categorie.soort !== soort && totaalGebruik(gebruikVanCategorie(id)) > 0) {
        toonFout(caFout, "De soort kan niet wijzigen zolang de categorie gebruikt wordt.");
        return;
      }
      if (categorie) {
        categorie.naam = naam;
        categorie.soort = soort;
        categorie.kleur = caKleur.value;
      }
      toonMelding("Je wijzigingen zijn bewaard.");
    }
    bewaar();
    caLeeg();
    tekenCategorieen();
  });

  caLijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const knop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    const categorie = gegevens.categorieen.find((c) => c.id === Number(knop?.dataset.id));
    if (!knop || !categorie) {
      return;
    }
    if (knop.dataset.actie === "bewerk") {
      caId.value = String(categorie.id);
      caNaam.value = categorie.naam;
      caSoort.value = categorie.soort;
      caKleur.value = categorie.kleur;
      caKnop.textContent = "Bewaren";
      caNaam.focus();
      return;
    }
    if (magWeg(categorie.naam, gebruikVanCategorie(categorie.id), `Categorie "${categorie.naam}" verwijderen?`)) {
      gegevens.categorieen = gegevens.categorieen.filter((c) => c.id !== categorie.id);
      bewaar();
      caLeeg();
      tekenCategorieen();
      toonMelding("Categorie verwijderd.");
    }
  });

  reForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const naam = reNaam.value.trim();
    const type = reType.value;
    const beginsaldoInCent = naarCent(reBegin.value);
    const id = Number(reId.value);
    const bestaatAl = gegevens.rekeningen.some((r) => r.naam.toLowerCase() === naam.toLowerCase() && r.id !== id);

    let melding = "";
    if (naam === "") {
      melding = "Geef de rekening een naam.";
    } else if (bestaatAl) {
      melding = "Er bestaat al een rekening met deze naam.";
    } else if (!(beginsaldoInCent >= 0)) {
      melding = "Het beginsaldo mag niet negatief zijn.";
    }
    toonFout(reFout, melding);
    if (melding !== "" || !isRekeningType(type)) {
      return;
    }

    if (reId.value === "") {
      gegevens.rekeningen.push({ id: nieuwId(gegevens.rekeningen), naam, type, beginsaldoInCent });
      toonMelding("Rekening toegevoegd.");
    } else {
      const rekening = gegevens.rekeningen.find((r) => r.id === id);
      if (rekening) {
        rekening.naam = naam;
        rekening.type = type;
        rekening.beginsaldoInCent = beginsaldoInCent;
      }
      toonMelding("Je wijzigingen zijn bewaard.");
    }
    bewaar();
    reLeeg();
    tekenRekeningen();
  });

  reLijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const knop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    const rekening = gegevens.rekeningen.find((r) => r.id === Number(knop?.dataset.id));
    if (!knop || !rekening) {
      return;
    }
    if (knop.dataset.actie === "bewerk") {
      reId.value = String(rekening.id);
      reNaam.value = rekening.naam;
      reType.value = rekening.type;
      reBegin.value = naarInvoer(rekening.beginsaldoInCent);
      reKnop.textContent = "Bewaren";
      reNaam.focus();
      return;
    }
    if (magWeg(rekening.naam, gebruikVanRekening(rekening.id), `Rekening "${rekening.naam}" verwijderen?`)) {
      gegevens.rekeningen = gegevens.rekeningen.filter((r) => r.id !== rekening.id);
      bewaar();
      reLeeg();
      tekenRekeningen();
      toonMelding("Rekening verwijderd.");
    }
  });

  zoek("#demo-herstel", HTMLButtonElement).addEventListener("click", () => {
    if (confirm("Alle gegevens terugzetten naar de demogegevens? Wat je zelf toevoegde, verdwijnt.")) {
      herstelDemo();
      tekenBeheer();
      toonMelding("De demogegevens zijn hersteld.");
    }
  });

  zoek("#alles-wissen", HTMLButtonElement).addEventListener("click", () => {
    if (confirm("Alle gegevens wissen? Rekeningen, categorieën, transacties, budgetten, spaardoelen en vaste lasten verdwijnen. Dit kan je niet ongedaan maken.")) {
      wisAlles();
      caLeeg();
      reLeeg();
      tekenBeheer();
      toonMelding("Alles is gewist. Maak eerst een rekening en een categorie aan.");
    }
  });
}
