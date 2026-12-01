// Moniva — pagina Spaardoelen: doelen beheren en bijdragen storten
import type { Spaardoel } from "../types.ts";
import { bewaar, gegevens, nieuwId } from "../opslag.ts";
import { gespaard, rekeningSaldo } from "../berekeningen.ts";
import { formatteerBedrag, formatteerDatum, naarCent, naarInvoer, vandaag } from "../formatteer.ts";
import { maak, maakBalk, maakKnop, toonFout, toonMelding, vulKeuzelijst, zoek } from "../dom.ts";

const form = zoek("#sd-form", HTMLFormElement);
const veldId = zoek("#sd-id", HTMLInputElement);
const veldNaam = zoek("#sd-naam", HTMLInputElement);
const veldDoel = zoek("#sd-doel", HTMLInputElement);
const veldPerMaand = zoek("#sd-permaand", HTMLInputElement);
const veldDatum = zoek("#sd-datum", HTMLInputElement);
const fout = zoek("#sd-fout", HTMLElement);
const knop = zoek("#sd-knop", HTMLButtonElement);
const annuleer = zoek("#sd-annuleer", HTMLButtonElement);

const bijdrageForm = zoek("#bd-form", HTMLFormElement);
const bijdrageDoel = zoek("#bd-doel", HTMLSelectElement);
const bijdrageBedrag = zoek("#bd-bedrag", HTMLInputElement);
const bijdrageRekening = zoek("#bd-rekening", HTMLSelectElement);
const bijdrageFout = zoek("#bd-fout", HTMLElement);

const lijst = zoek("#sd-lijst", HTMLElement);

function maakFormulierLeeg(): void {
  form.reset();
  veldId.value = "";
  zoek("#sd-titel", HTMLElement).textContent = "Nieuw spaardoel";
  knop.textContent = "Toevoegen";
  annuleer.hidden = true;
  toonFout(fout, "");
}

function bewerk(doel: Spaardoel): void {
  veldId.value = String(doel.id);
  veldNaam.value = doel.naam;
  veldDoel.value = naarInvoer(doel.doelInCent);
  veldPerMaand.value = naarInvoer(doel.perMaandInCent);
  veldDatum.value = doel.streefdatum;
  zoek("#sd-titel", HTMLElement).textContent = "Spaardoel bewerken";
  knop.textContent = "Wijziging bewaren";
  annuleer.hidden = false;
  veldNaam.focus();
}

function maakKaart(doel: Spaardoel): HTMLElement {
  const opzij = gespaard(doel.id);
  const procent = Math.min(100, Math.round((opzij / doel.doelInCent) * 100));
  const bereikt = opzij >= doel.doelInCent;
  const kaart = maak("article", "kaart");

  const kop = maak("div", "mb-3 flex items-start justify-between gap-2");
  const titel = maak("div", "");
  titel.append(maak("h3", "font-display uppercase text-lg", doel.naam), maak("p", "text-sm text-grijs", `Streefdatum ${formatteerDatum(doel.streefdatum)}`));
  const knoppen = maak("div", "flex shrink-0 gap-1");
  knoppen.append(maakKnop("", "bi-pencil", "bewerk", String(doel.id)), maakKnop("", "bi-trash", "verwijder", String(doel.id)));
  kop.append(titel, knoppen);

  const bedrag = maak("p", "mb-2", "");
  bedrag.append(maak("span", "font-display uppercase text-2xl", formatteerBedrag(opzij)), maak("span", "text-grijs", ` van ${formatteerBedrag(doel.doelInCent)}`));

  const balk = maakBalk(procent, bereikt ? "bg-accent" : "bg-accent");

  const tekst = bereikt ? "Doel bereikt! 🎉" : `${procent}% · nog ${formatteerBedrag(doel.doelInCent - opzij)} · plan ${formatteerBedrag(doel.perMaandInCent)} per maand`;
  kaart.append(kop, bedrag, balk, maak("p", "mt-2 text-sm text-grijs", tekst));
  return kaart;
}

function tekenLijst(): void {
  lijst.replaceChildren();
  if (gegevens.spaardoelen.length === 0) {
    lijst.append(maak("p", "kaart text-grijs sm:col-span-2", "Nog geen spaardoelen. Maak er links een aan, bv. een noodfonds."));
  }
  for (const doel of gegevens.spaardoelen) {
    lijst.append(maakKaart(doel));
  }
}

export function tekenSpaardoelen(): void {
  vulKeuzelijst(bijdrageDoel, gegevens.spaardoelen.map((doel) => ({ waarde: String(doel.id), tekst: doel.naam })), "Kies een spaardoel");
  vulKeuzelijst(bijdrageRekening, gegevens.rekeningen.map((rekening) => ({ waarde: String(rekening.id), tekst: `${rekening.naam} (${formatteerBedrag(rekeningSaldo(rekening.id))})` })), "Kies een rekening");
  tekenLijst();
}

export function startSpaardoelen(): void {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const naam = veldNaam.value.trim();
    const doelInCent = naarCent(veldDoel.value);
    const perMaandInCent = naarCent(veldPerMaand.value);
    const id = Number(veldId.value);

    // Zelfde naam (hoofdletters tellen niet mee) bij een ánder spaardoel? De database laat dat ook niet toe (UNIQUE).
    const bestaatAl = gegevens.spaardoelen.some((d) => d.naam.toLowerCase() === naam.toLowerCase() && d.id !== id);

    let melding = "";
    if (naam === "") {
      melding = "Geef het spaardoel een naam.";
    } else if (bestaatAl) {
      melding = "Er bestaat al een spaardoel met deze naam.";
    } else if (!(doelInCent > 0)) {
      melding = "Het doelbedrag moet groter zijn dan €0.";
    } else if (perMaandInCent < 0) {
      melding = "Het bedrag per maand mag niet negatief zijn.";
    } else if (perMaandInCent > doelInCent) {
      melding = "Het bedrag per maand kan niet groter zijn dan het doelbedrag.";
    } else if (veldDatum.value <= vandaag()) {
      melding = "De streefdatum moet in de toekomst liggen.";
    } else if (veldId.value !== "" && doelInCent < gespaard(id)) {
      melding = `Je hebt al ${formatteerBedrag(gespaard(id))} gespaard. Het doel kan niet lager zijn.`;
    }
    toonFout(fout, melding);
    if (melding !== "") {
      return;
    }

    if (veldId.value === "") {
      gegevens.spaardoelen.push({ id: nieuwId(gegevens.spaardoelen), naam, doelInCent, perMaandInCent, streefdatum: veldDatum.value });
      toonMelding("Spaardoel toegevoegd.");
    } else {
      const doel = gegevens.spaardoelen.find((d) => d.id === id);
      if (doel) {
        doel.naam = naam;
        doel.doelInCent = doelInCent;
        doel.perMaandInCent = perMaandInCent;
        doel.streefdatum = veldDatum.value;
      }
      toonMelding("Spaardoel aangepast.");
    }
    bewaar();
    maakFormulierLeeg();
    tekenSpaardoelen();
  });

  annuleer.addEventListener("click", maakFormulierLeeg);

  bijdrageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const spaardoelId = Number(bijdrageDoel.value);
    const rekeningId = Number(bijdrageRekening.value);
    const bedragInCent = naarCent(bijdrageBedrag.value);
    const doel = gegevens.spaardoelen.find((d) => d.id === spaardoelId);

    let melding = "";
    if (!doel) {
      melding = "Kies een spaardoel.";
    } else if (!(bedragInCent > 0)) {
      melding = "Een bijdrage moet groter zijn dan €0.";
    } else if (bedragInCent > doel.doelInCent - gespaard(doel.id)) {
      melding = `Je hebt nog maar ${formatteerBedrag(doel.doelInCent - gespaard(doel.id))} nodig voor dit doel.`;
    } else if (bedragInCent > rekeningSaldo(rekeningId)) {
      melding = "Er staat niet genoeg geld op die rekening.";
    }
    toonFout(bijdrageFout, melding);
    if (melding !== "" || !doel) {
      return;
    }

    gegevens.spaarbijdragen.push({ id: nieuwId(gegevens.spaarbijdragen), spaardoelId, rekeningId, datum: vandaag(), bedragInCent });
    bewaar();
    bijdrageForm.reset();
    tekenSpaardoelen();
    toonMelding(gespaard(doel.id) >= doel.doelInCent ? `Proficiat, je spaardoel "${doel.naam}" is bereikt!` : `${formatteerBedrag(bedragInCent)} gestort voor "${doel.naam}".`);
  });

  lijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const actieKnop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    const doel = gegevens.spaardoelen.find((d) => d.id === Number(actieKnop?.dataset.id));
    if (!actieKnop || !doel) {
      return;
    }
    if (actieKnop.dataset.actie === "bewerk") {
      bewerk(doel);
    } else if (confirm(`Spaardoel "${doel.naam}" verwijderen? De bijdragen gaan terug naar je rekening.`)) {
      gegevens.spaardoelen = gegevens.spaardoelen.filter((d) => d.id !== doel.id);
      gegevens.spaarbijdragen = gegevens.spaarbijdragen.filter((b) => b.spaardoelId !== doel.id);
      bewaar();
      maakFormulierLeeg();
      tekenSpaardoelen();
      toonMelding("Spaardoel verwijderd.");
    }
  });

  maakFormulierLeeg();
}
