// Moniva — pagina Budgetten: een limiet per categorie per maand (businessregel 1)
import type { Budget } from "../types.ts";
import { bewaar, gegevens } from "../opslag.ts";
import { budgetStatus, categorieNaam, zoekBudget } from "../berekeningen.ts";
import { formatteerBedrag, formatteerMaand, huidigeMaand, naarCent, naarInvoer } from "../formatteer.ts";
import { maak, maakKnop, toonFout, toonMelding, vulKeuzelijst, zoek } from "../dom.ts";

const form = zoek<HTMLFormElement>("#bu-form");
const veldSleutel = zoek<HTMLInputElement>("#bu-sleutel");
const veldCategorie = zoek<HTMLSelectElement>("#bu-categorie");
const veldMaand = zoek<HTMLInputElement>("#bu-maand");
const veldLimiet = zoek<HTMLInputElement>("#bu-limiet");
const fout = zoek<HTMLElement>("#bu-fout");
const knop = zoek<HTMLButtonElement>("#bu-knop");
const annuleer = zoek<HTMLButtonElement>("#bu-annuleer");
const toonMaand = zoek<HTMLInputElement>("#bu-toon-maand");
const lijst = zoek<HTMLElement>("#bu-lijst");

/** Een budget heeft geen eigen id: de sleutel is categorie + maand, bv. "4|2026-11". */
function sleutel(budget: Budget): string {
  return `${budget.categorieId}|${budget.maand}`;
}

function zoekMetSleutel(tekst: string): Budget | undefined {
  return gegevens.budgetten.find((budget) => sleutel(budget) === tekst);
}

/** Welke kleur en welk label hoort bij welke status? */
const STATUSSEN = {
  ok: { balk: "bg-goed", label: "Op schema", badge: "bg-goed/10 text-goed" },
  bijna: { balk: "bg-let-op", label: "Let op", badge: "bg-let-op/15 text-let-op" },
  op: { balk: "bg-let-op", label: "Opgebruikt", badge: "bg-let-op/15 text-let-op" },
  over: { balk: "bg-fout", label: "Overschreden", badge: "bg-fout/10 text-fout" },
} as const;

function maakFormulierLeeg(): void {
  form.reset();
  veldSleutel.value = "";
  veldCategorie.disabled = false;
  veldMaand.disabled = false;
  veldMaand.value = toonMaand.value;
  zoek<HTMLElement>("#bu-titel").textContent = "Nieuw budget";
  knop.textContent = "Toevoegen";
  annuleer.hidden = true;
  toonFout(fout, "");
}

function bewerk(budget: Budget): void {
  veldSleutel.value = sleutel(budget);
  veldCategorie.value = String(budget.categorieId);
  veldMaand.value = budget.maand;
  veldLimiet.value = naarInvoer(budget.limietInCent);
  // De sleutel (categorie + maand) kan niet wijzigen, alleen de limiet
  veldCategorie.disabled = true;
  veldMaand.disabled = true;
  zoek<HTMLElement>("#bu-titel").textContent = "Budget bewerken";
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
  titel.append(maak("h3", "font-display text-lg font-bold", categorieNaam(budget.categorieId)), maak("p", "text-sm text-grijs", `Limiet ${formatteerBedrag(budget.limietInCent)}`));
  kop.append(titel, maak("span", `rounded-full px-3 py-1 text-xs font-bold ${stijl.badge}`, stijl.label));

  const bedragen = maak("p", "mb-2 font-display text-2xl font-bold", formatteerBedrag(overzicht.uitgegeven));
  const balk = maak("div", "h-2 overflow-hidden rounded-full bg-papier");
  const vulling = maak("div", `h-full rounded-full ${stijl.balk}`);
  vulling.style.width = `${Math.min(overzicht.procent, 100)}%`;
  balk.append(vulling);

  const voet = maak("div", "mt-3 flex items-center justify-between gap-2");
  voet.append(maak("p", "text-sm text-grijs", overzicht.tekst));
  const knoppen = maak("div", "flex shrink-0 gap-1");
  knoppen.append(maakKnop("", "bi-pencil", "bewerk", sleutel(budget)), maakKnop("", "bi-trash", "verwijder", sleutel(budget)));
  voet.append(knoppen);

  kaart.append(kop, bedragen, balk, voet);
  return kaart;
}

function tekenLijst(): void {
  const maand = toonMaand.value;
  const budgetten = gegevens.budgetten
    .filter((budget) => budget.maand === maand)
    .sort((a, b) => budgetStatus(b).procent - budgetStatus(a).procent);
  lijst.replaceChildren();
  if (budgetten.length === 0) {
    lijst.append(maak("p", "kaart text-grijs sm:col-span-2", `Er zijn nog geen budgetten voor ${formatteerMaand(maand)}. Maak er links een aan.`));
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

    if (veldSleutel.value === "") {
      const categorieId = Number(veldCategorie.value);
      const maand = veldMaand.value;
      // Eén budget per categorie per maand (zoals de samengestelde sleutel in de database)
      if (zoekBudget(categorieId, maand)) {
        toonFout(fout, "Voor deze categorie bestaat al een budget in deze maand. Bewerk dat budget.");
        return;
      }
      gegevens.budgetten.push({ categorieId, maand, limietInCent });
      toonMaand.value = maand;
      toonMelding("Budget toegevoegd.");
    } else {
      const budget = zoekMetSleutel(veldSleutel.value);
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
    const budget = zoekMetSleutel(actieKnop?.dataset.id ?? "");
    if (!actieKnop || !budget) {
      return;
    }
    if (actieKnop.dataset.actie === "bewerk") {
      bewerk(budget);
    } else if (confirm(`Budget voor ${categorieNaam(budget.categorieId)} verwijderen? Je transacties blijven bewaard.`)) {
      gegevens.budgetten = gegevens.budgetten.filter((b) => b !== budget);
      bewaar();
      maakFormulierLeeg();
      tekenLijst();
      toonMelding("Budget verwijderd.");
    }
  });

  maakFormulierLeeg();
}
