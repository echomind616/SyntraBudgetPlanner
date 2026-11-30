// Moniva — alle berekeningen op één plaats
// Elke pagina gebruikt deze functies, zodat overal dezelfde cijfers staan.
// Businessregel 1: budgetStatus()      Businessregel 2: veiligTeBesteden()
import type { Budget, BudgetStatus, Categorie, Transactie, VasteLast } from "./types.ts";
import { gegevens } from "./opslag.ts";
import { formatteerBedrag, vandaag } from "./formatteer.ts";

/* ---------- Opzoeken ---------- */

export function zoekCategorie(id: number): Categorie | undefined {
  return gegevens.categorieen.find((categorie) => categorie.id === id);
}

export function categorieNaam(id: number): string {
  return zoekCategorie(id)?.naam ?? "Onbekend";
}

export function rekeningNaam(id: number): string {
  return gegevens.rekeningen.find((rekening) => rekening.id === id)?.naam ?? "Onbekend";
}

/** Een transactie is een inkomen als haar categorie een inkomstencategorie is. */
export function isInkomen(transactie: Transactie): boolean {
  return zoekCategorie(transactie.categorieId)?.soort === "inkomen";
}

/* ---------- Saldo ---------- */

/** Saldo = beginsaldo + inkomsten - uitgaven - spaarbijdragen (alles tot en met vandaag). */
export function rekeningSaldo(rekeningId: number): number {
  const rekening = gegevens.rekeningen.find((r) => r.id === rekeningId);
  if (!rekening) {
    return 0;
  }
  let saldo = rekening.beginsaldoInCent;
  for (const transactie of gegevens.transacties) {
    if (transactie.rekeningId === rekeningId && transactie.datum <= vandaag()) {
      saldo += isInkomen(transactie) ? transactie.bedragInCent : -transactie.bedragInCent;
    }
  }
  for (const bijdrage of gegevens.spaarbijdragen) {
    if (bijdrage.rekeningId === rekeningId && bijdrage.datum <= vandaag()) {
      saldo -= bijdrage.bedragInCent;
    }
  }
  return saldo;
}

/** Het saldo van alle rekeningen samen. */
export function totaalSaldo(): number {
  return gegevens.rekeningen.reduce((totaal, rekening) => totaal + rekeningSaldo(rekening.id), 0);
}

/* ---------- Maandcijfers ---------- */

/** Om te sorteren: de nieuwste datum eerst; op dezelfde dag de laatst toegevoegde eerst. */
export function nieuwsteEerst(a: Transactie, b: Transactie): number {
  if (a.datum === b.datum) {
    return b.id - a.id;
  }
  return a.datum < b.datum ? 1 : -1;
}

export function transactiesInMaand(maand: string): Transactie[] {
  return gegevens.transacties.filter((transactie) => transactie.datum.startsWith(maand));
}

export interface Maandtotalen {
  inkomsten: number;
  uitgaven: number;
  netto: number;
}

export function maandTotalen(maand: string): Maandtotalen {
  let inkomsten = 0;
  let uitgaven = 0;
  for (const transactie of transactiesInMaand(maand)) {
    if (isInkomen(transactie)) {
      inkomsten += transactie.bedragInCent;
    } else {
      uitgaven += transactie.bedragInCent;
    }
  }
  return { inkomsten, uitgaven, netto: inkomsten - uitgaven };
}

export function uitgegevenInCategorie(categorieId: number, maand: string): number {
  return transactiesInMaand(maand)
    .filter((transactie) => transactie.categorieId === categorieId)
    .reduce((totaal, transactie) => totaal + transactie.bedragInCent, 0);
}

export interface CategorieUitgave {
  categorie: Categorie;
  bedragInCent: number;
}

/** De uitgaven van een maand per categorie, de grootste eerst. */
export function uitgavenPerCategorie(maand: string): CategorieUitgave[] {
  return gegevens.categorieen
    .filter((categorie) => categorie.soort === "uitgave")
    .map((categorie) => ({ categorie, bedragInCent: uitgegevenInCategorie(categorie.id, maand) }))
    .filter((regel) => regel.bedragInCent > 0)
    .sort((a, b) => b.bedragInCent - a.bedragInCent);
}

/* =========================================================
   BUSINESSREGEL 1 — Budgetbewaking
   ok    minder dan 80% gebruikt
   bijna 80% of meer
   op    precies 100%
   over  meer dan 100%
   ========================================================= */

export interface BudgetOverzicht {
  budget: Budget;
  uitgegeven: number;
  rest: number;
  procent: number;
  status: BudgetStatus;
  tekst: string;
}

export function budgetStatus(budget: Budget): BudgetOverzicht {
  const uitgegeven = uitgegevenInCategorie(budget.categorieId, budget.maand);
  const rest = budget.limietInCent - uitgegeven;
  const procent = Math.round((uitgegeven / budget.limietInCent) * 100);

  let status: BudgetStatus = "ok";
  let tekst = `Nog ${formatteerBedrag(rest)} over.`;
  if (uitgegeven > budget.limietInCent) {
    status = "over";
    tekst = `Budget overschreden met ${formatteerBedrag(-rest)}.`;
  } else if (uitgegeven === budget.limietInCent) {
    status = "op";
    tekst = "Budget volledig opgebruikt.";
  } else if (procent >= 80) {
    status = "bijna";
    tekst = `${procent}% gebruikt, nog ${formatteerBedrag(rest)} over.`;
  }
  return { budget, uitgegeven, rest, procent, status, tekst };
}

/** Het budget van een categorie in een maand, als het bestaat. */
export function zoekBudget(categorieId: number, maand: string): Budget | undefined {
  return gegevens.budgetten.find((budget) => budget.categorieId === categorieId && budget.maand === maand);
}

/* ---------- Spaardoelen ---------- */

export function gespaard(spaardoelId: number): number {
  return gegevens.spaarbijdragen
    .filter((bijdrage) => bijdrage.spaardoelId === spaardoelId)
    .reduce((totaal, bijdrage) => totaal + bijdrage.bedragInCent, 0);
}

export function totaalGespaard(): number {
  return gegevens.spaarbijdragen.reduce((totaal, bijdrage) => totaal + bijdrage.bedragInCent, 0);
}

/** Wat moet er deze maand nog gespaard worden volgens de spaarplannen? */
export function nogTeSparen(maand: string): number {
  let totaal = 0;
  for (const doel of gegevens.spaardoelen) {
    const nogNodig = doel.doelInCent - gespaard(doel.id);
    const ditMaandGestort = gegevens.spaarbijdragen
      .filter((bijdrage) => bijdrage.spaardoelId === doel.id && bijdrage.datum.startsWith(maand))
      .reduce((som, bijdrage) => som + bijdrage.bedragInCent, 0);
    const plan = Math.min(doel.perMaandInCent, nogNodig);
    totaal += Math.max(0, plan - ditMaandGestort);
  }
  return totaal;
}

/* ---------- Vaste lasten ---------- */

/** Is deze vaste last in deze maand al betaald? Dan bestaat er een transactie mee. */
export function isBetaald(vasteLast: VasteLast, maand: string): boolean {
  return transactiesInMaand(maand).some((transactie) => transactie.vasteLastId === vasteLast.id);
}

/** De actieve vaste lasten die deze maand nog niet betaald zijn. */
export function openstaandeVasteLasten(maand: string): VasteLast[] {
  return gegevens.vasteLasten
    .filter((vasteLast) => vasteLast.actief && !isBetaald(vasteLast, maand))
    .sort((a, b) => a.dag - b.dag);
}

/* =========================================================
   BUSINESSREGEL 2 — Veilig te besteden
   veilig = saldo van je rekeningen
            - vaste lasten die deze maand nog betaald moeten worden
            - wat je deze maand nog wilt sparen
   Geen dubbeltelling: een betaalde vaste last staat al als transactie
   in het saldo, en telt daarom niet meer mee bij de openstaande.
   ========================================================= */

export interface VeiligTeBesteden {
  saldo: number;
  vasteLasten: number;
  sparen: number;
  bedrag: number;
}

export function veiligTeBesteden(maand: string): VeiligTeBesteden {
  const saldo = totaalSaldo();
  const vasteLasten = openstaandeVasteLasten(maand).reduce((totaal, vasteLast) => totaal + vasteLast.bedragInCent, 0);
  const sparen = nogTeSparen(maand);
  return { saldo, vasteLasten, sparen, bedrag: saldo - vasteLasten - sparen };
}
