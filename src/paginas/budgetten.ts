// Moniva — pagina Budgetten: een limiet per categorie per maand (businessregel 1)
import type { Budget } from "../types.ts";
import { bewaar, gegevens, nieuwId } from "../opslag.ts";
import { budgetStatus, categorieNaam, zoekBudget } from "../berekeningen.ts";
import { formatteerBedrag, formatteerMaand, huidigeMaand, naarCent, naarInvoer } from "../formatteer.ts";
import { maak, maakBalk, maakKnop, toonFout, toonMelding, vulKeuzelijst, zoek } from "../dom.ts";

const form = zoek("#bu-form", HTMLFormElement);
const veldId = zoek("#bu-id", HTMLInputElement);
const veldCategorie = zoek("#bu-categorie", HTMLSelectElement);
const veldMaand = zoek("#bu-maand", HTMLInputElement);
const veldLimiet = zoek("#bu-limiet", HTMLInputElement);
const fout = zoek("#bu-fout", HTMLElement);
const knop = zoek("#bu-knop", HTMLButtonElement);
const annuleer = zoek("#bu-annuleer", HTMLButtonElement);
const toonMaand = zoek("#bu-toon-maand", HTMLInputElement);
const lijst = zoek("#bu-lijst", HTMLElement);
const alleenAandacht = zoek("#bu-alleen-aandacht", HTMLInputElement);

/** Welke kleur en welk label hoort bij welke status? */
const STATUSSEN = {
  ok: { balk: "bg-goed", label: "Op schema", badge: "bg-goed/10 text-goed" },
  bijna: { balk: "bg-let-op", label: "Let op", badge: "bg-let-op/15 text-let-op" },
  op: { balk: "bg-let-op", label: "Opgebruikt", badge: "bg-let-op/15 text-let-op" },
  over: { balk: "bg-fout", label: "Overschreden", badge: "bg-fout/10 text-fout" },
} as const;

function maakFormulierLeeg(): void {
  form.reset();
  veldId.value = "";
  veldCategorie.disabled = false;
  veldMaand.disabled = false;
  veldMaand.value = toonMaand.value;
  zoek("#bu-titel", HTMLElement).textContent = "Nieuw budget";
  knop.textContent = "Toevoegen";
  annuleer.hidden = true;
  toonFout(fout, "");
}

function bewerk(budget: Budget): void {
  veldId.value = String(budget.id);
  veldCategorie.value = String(budget.categorieId);
  veldMaand.value = budget.maand;
  veldLimiet.value = naarInvoer(budget.limietInCent);
  // De categorie en de maand kunnen niet wijzigen, alleen de limiet
  veldCategorie.disabled = true;
  veldMaand.disabled = true;
  zoek("#bu-titel", HTMLElement).textContent = "Budget bewerken";
  knop.textContent = "Wijziging bewaren";
  annuleer.hidden = false;
  veldLimiet.focus();
}

function maakKaart(budget: Budget): HTMLElement {
  const overzicht = budgetStatus(budget);
  const stijl = STATUSSEN[overzicht.status];
  const kaart = maak("article", "kaart");

  const kop = maak("div", "mb-3 flex items-start justify-between gap-2");
  const titel = maak("div", "");
  titel.append(maak("h3", "font-display uppercase text-lg", categorieNaam(budget.categorieId)), maak("p", "text-sm text-grijs", `Limiet ${formatteerBedrag(budget.limietInCent)}`));
  kop.append(titel, maak("span", `rounded-full px-3 py-1 text-xs font-bold ${stijl.badge}`, stijl.label));

  const bedragen = maak("p", "mb-2 font-display uppercase text-2xl", formatteerBedrag(overzicht.uitgegeven));
  const balk = maakBalk(overzicht.procent, stijl.balk);

  const voet = maak("div", "mt-3 flex items-center justify-between gap-2");
  voet.append(maak("p", "text-sm text-grijs", overzicht.tekst));
  const knoppen = maak("div", "flex shrink-0 gap-1");
  knoppen.append(maakKnop("", "bi-pencil", "bewerk", String(budget.id)), maakKnop("", "bi-trash", "verwijder", String(budget.id)));
  voet.append(knoppen);

  kaart.append(kop, bedragen, balk, voet);
  return kaart;
}

function tekenLijst(): void {
  const maand = toonMaand.value;
  const budgetten = gegevens.budgetten
    .filter((budget) => budget.maand === maand)
    // De schakelaar "Alleen wat aandacht vraagt": alleen budgetten op 80% of meer (businessregel 1)
    .filter((budget) => !alleenAandacht.checked || budgetStatus(budget).status !== "ok")
    .sort((a, b) => budgetStatus(b).procent - budgetStatus(a).procent);
  lijst.replaceChildren();
  if (budgetten.length === 0) {
    const tekst = alleenAandacht.checked ? `Geen budgetten die aandacht vragen in ${formatteerMaand(maand)}.` : `Er zijn nog geen budgetten voor ${formatteerMaand(maand)}. Maak er links een aan.`;
    lijst.append(maak("p", "kaart text-grijs sm:col-span-2", tekst));
  }
  for (const budget of budgetten) {
    lijst.append(maakKaart(budget));
  }
}

export function tekenBudgetten(): void {
  const uitgaven = gegevens.categorieen.filter((categorie) => categorie.soort === "uitgave");
  vulKeuzelijst(veldCategorie, uitgaven.map((categorie) => ({ waarde: String(categorie.id), tekst: categorie.naam })), "Kies een categorie");
  tekenLijst();
}

export function startBudgetten(): void {
  toonMaand.value = huidigeMaand();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const limietInCent = naarCent(veldLimiet.value);
    if (!(limietInCent > 0)) {
      toonFout(fout, "Het budget moet groter zijn dan €0.");
      return;
    }

    if (veldId.value === "") {
      const categorieId = Number(veldCategorie.value);
      const maand = veldMaand.value;
      // Eén budget per categorie per maand (zoals UNIQUE (categorienr, maand) in de database)
      if (zoekBudget(categorieId, maand)) {
        toonFout(fout, "Voor deze categorie bestaat al een budget in deze maand. Bewerk dat budget.");
        return;
      }
      gegevens.budgetten.push({ id: nieuwId(gegevens.budgetten), categorieId, maand, limietInCent });
      toonMaand.value = maand;
      toonMelding("Budget toegevoegd.");
    } else {
      const budget = gegevens.budgetten.find((b) => b.id === Number(veldId.value));
      if (budget) {
        budget.limietInCent = limietInCent;
      }
      toonMelding("Budget aangepast.");
    }
    bewaar();
    maakFormulierLeeg();
    tekenLijst();
  });

  annuleer.addEventListener("click", maakFormulierLeeg);

  alleenAandacht.addEventListener("change", tekenLijst);

  toonMaand.addEventListener("change", () => {
    if (toonMaand.value === "") {
      toonMaand.value = huidigeMaand();
    }
    maakFormulierLeeg();
    tekenLijst();
  });

  lijst.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const actieKnop = event.target.closest<HTMLButtonElement>("button[data-actie]");
    const budget = gegevens.budgetten.find((b) => b.id === Number(actieKnop?.dataset.id));
    if (!actieKnop || !budget) {
      return;
    }
    if (actieKnop.dataset.actie === "bewerk") {
      bewerk(budget);
    } else if (confirm(`Budget voor ${categorieNaam(budget.categorieId)} verwijderen? Je transacties blijven bewaard.`)) {
      gegevens.budgetten = gegevens.budgetten.filter((b) => b.id !== budget.id);
      bewaar();
      maakFormulierLeeg();
      tekenLijst();
      toonMelding("Budget verwijderd.");
    }
  });

  maakFormulierLeeg();
}
