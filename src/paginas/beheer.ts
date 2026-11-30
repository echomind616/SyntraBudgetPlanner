// Moniva — pagina Beheer: categorieën, rekeningen en de demogegevens
import type { RekeningType, Soort } from "../types.ts";
import { bewaar, gegevens, herstelDemo, nieuwId } from "../opslag.ts";
import { rekeningSaldo } from "../berekeningen.ts";
import { formatteerBedrag, formatteerMaand, naarCent, naarInvoer } from "../formatteer.ts";
import { maak, maakKnop, toonFout, toonMelding, zoek } from "../dom.ts";

/* ---------- Categorieën ---------- */

const caForm = zoek<HTMLFormElement>("#ca-form");
const caId = zoek<HTMLInputElement>("#ca-id");
const caNaam = zoek<HTMLInputElement>("#ca-naam");
const caSoort = zoek<HTMLSelectElement>("#ca-soort");
const caKleur = zoek<HTMLInputElement>("#ca-kleur");
const caKnop = zoek<HTMLButtonElement>("#ca-knop");
const caFout = zoek<HTMLElement>("#ca-fout");
const caLijst = zoek<HTMLElement>("#ca-lijst");

/** Hoe vaak wordt een categorie nog gebruikt? Dan mag ze niet weg (zoals een vreemde sleutel). */
function gebruikVanCategorie(id: number): number {
  return (
    gegevens.transacties.filter((t) => t.categorieId === id).length +
    gegevens.budgetten.filter((b) => b.categorieId === id).length +
    gegevens.vasteLasten.filter((v) => v.categorieId === id).length
  );
}

/** "1 budget" of "2 budgetten": enkelvoud of meervoud volgens het aantal. */
function aantalTekst(aantal: number, enkelvoud: string, meervoud: string): string {
  return `${aantal} ${aantal === 1 ? enkelvoud : meervoud}`;
}

/** Waar wordt een categorie nog gebruikt? Bv. "2 budgetten (oktober 2026, november 2026)". */
function waarGebruiktCategorie(id: number): string {
  const delen: string[] = [];
  const transacties = gegevens.transacties.filter((t) => t.categorieId === id).length;
  if (transacties > 0) {
    delen.push(aantalTekst(transacties, "transactie", "transacties"));
  }
  const budgetten = gegevens.budgetten.filter((b) => b.categorieId === id);
  if (budgetten.length > 0) {
    // De maanden erbij, want de pagina Budgetten toont maar één maand tegelijk
    const maanden = budgetten.map((b) => b.maand).sort().map(formatteerMaand);
    delen.push(`${aantalTekst(budgetten.length, "budget", "budgetten")} (${maanden.join(", ")})`);
  }
  const vasteLasten = gegevens.vasteLasten.filter((v) => v.categorieId === id).length;
  if (vasteLasten > 0) {
    delen.push(aantalTekst(vasteLasten, "vaste last", "vaste lasten"));
  }
  return delen.join(", ");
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
    const waar = waarGebruiktCategorie(categorie.id);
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

const reForm = zoek<HTMLFormElement>("#re-form");
const reId = zoek<HTMLInputElement>("#re-id");
const reNaam = zoek<HTMLInputElement>("#re-naam");
const reType = zoek<HTMLSelectElement>("#re-type");
const reBegin = zoek<HTMLInputElement>("#re-begin");
const reKnop = zoek<HTMLButtonElement>("#re-knop");
const reFout = zoek<HTMLElement>("#re-fout");
const reLijst = zoek<HTMLElement>("#re-lijst");

function gebruikVanRekening(id: number): number {
  return (
    gegevens.transacties.filter((t) => t.rekeningId === id).length +
    gegevens.spaarbijdragen.filter((b) => b.rekeningId === id).length +
    gegevens.vasteLasten.filter((v) => v.rekeningId === id).length
  );
}

/** Waar wordt een rekening nog gebruikt? Bv. "12 transacties, 1 spaarbijdrage". */
function waarGebruiktRekening(id: number): string {
  const delen: string[] = [];
  const transacties = gegevens.transacties.filter((t) => t.rekeningId === id).length;
  if (transacties > 0) {
    delen.push(aantalTekst(transacties, "transactie", "transacties"));
  }
  const bijdragen = gegevens.spaarbijdragen.filter((b) => b.rekeningId === id).length;
  if (bijdragen > 0) {
    delen.push(aantalTekst(bijdragen, "spaarbijdrage", "spaarbijdragen"));
  }
  const vasteLasten = gegevens.vasteLasten.filter((v) => v.rekeningId === id).length;
  if (vasteLasten > 0) {
    delen.push(aantalTekst(vasteLasten, "vaste last", "vaste lasten"));
  }
  return delen.join(", ");
}

function isRekeningType(waarde: string): waarde is RekeningType {
  return waarde === "betaalrekening" || waarde === "cash";
}

function tekenRekeningen(): void {
  reLijst.replaceChildren();
  for (const rekening of gegevens.rekeningen) {
    const li = maak("li", "flex items-center gap-3 py-2");
    const icoon = maak("i", `bi ${rekening.type === "cash" ? "bi-cash-coin" : "bi-credit-card"} text-xl text-groen`);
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
      if (categorie && categorie.soort !== soort && gebruikVanCategorie(id) > 0) {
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
    if (gebruikVanCategorie(categorie.id) > 0) {
      toonMelding(`"${categorie.naam}" wordt nog gebruikt in ${waarGebruiktCategorie(categorie.id)}. Verwijder die eerst.`, "fout");
    } else if (confirm(`Categorie "${categorie.naam}" verwijderen?`)) {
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
    if (gebruikVanRekening(rekening.id) > 0) {
      toonMelding(`"${rekening.naam}" wordt nog gebruikt in ${waarGebruiktRekening(rekening.id)}. Verwijder die eerst.`, "fout");
    } else if (confirm(`Rekening "${rekening.naam}" verwijderen?`)) {
      gegevens.rekeningen = gegevens.rekeningen.filter((r) => r.id !== rekening.id);
      bewaar();
      reLeeg();
      tekenRekeningen();
      toonMelding("Rekening verwijderd.");
    }
  });

  zoek<HTMLButtonElement>("#demo-herstel").addEventListener("click", () => {
    if (confirm("Alle gegevens terugzetten naar de demogegevens? Wat je zelf toevoegde, verdwijnt.")) {
      herstelDemo();
      tekenBeheer();
      toonMelding("De demogegevens zijn hersteld.");
    }
  });
}
