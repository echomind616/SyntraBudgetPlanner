// Moniva — gegevens bewaren in localStorage (Roast & Co. 4.4, cursus TypeScript hoofdstuk 7)
// De frontend is NIET met de database verbonden: alles staat in de browser.
import type { Budget, Categorie, Gegevens, Rekening, Spaarbijdrage, Spaardoel, Transactie, VasteLast } from "./types.ts";
import { maakStartgegevens } from "./startgegevens.ts";

const BEWAARSLEUTEL = "moniva-gegevens";

/* ---------- Type guards (cursus TypeScript 7.3 en 7.5) ----------
   Wat uit localStorage komt is unknown: iemand kan het in DevTools aangepast hebben.
   Elke type guard kijkt één record na. Een record dat niet klopt, laten we weg. */

/** Een object waarvan je de velden nog niet kent. */
type OnbekendObject = { [sleutel: string]: unknown };

function isObject(waarde: unknown): waarde is OnbekendObject {
  return typeof waarde === "object" && waarde !== null && !Array.isArray(waarde);
}

function isTekst(waarde: unknown): waarde is string {
  return typeof waarde === "string";
}

/** Een echt getal: geen NaN en geen Infinity. */
function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function isRekening(waarde: unknown): waarde is Rekening {
  return isObject(waarde) && isGetal(waarde.id) && isTekst(waarde.naam) && (waarde.type === "betaalrekening" || waarde.type === "cash") && isGetal(waarde.beginsaldoInCent);
}

function isCategorie(waarde: unknown): waarde is Categorie {
  return isObject(waarde) && isGetal(waarde.id) && isTekst(waarde.naam) && (waarde.soort === "inkomen" || waarde.soort === "uitgave") && isTekst(waarde.kleur);
}

function isTransactie(waarde: unknown): waarde is Transactie {
  return (
    isObject(waarde) &&
    isGetal(waarde.id) &&
    isTekst(waarde.datum) &&
    isTekst(waarde.omschrijving) &&
    isGetal(waarde.bedragInCent) &&
    isGetal(waarde.categorieId) &&
    isGetal(waarde.rekeningId) &&
    (waarde.vasteLastId === undefined || isGetal(waarde.vasteLastId))
  );
}

/** De limiet moet groter zijn dan 0: het percentage is een deling door de limiet. */
function isBudget(waarde: unknown): waarde is Budget {
  return isObject(waarde) && isGetal(waarde.id) && isGetal(waarde.categorieId) && isTekst(waarde.maand) && isGetal(waarde.limietInCent) && waarde.limietInCent > 0;
}

function isSpaardoel(waarde: unknown): waarde is Spaardoel {
  return isObject(waarde) && isGetal(waarde.id) && isTekst(waarde.naam) && isGetal(waarde.doelInCent) && isGetal(waarde.perMaandInCent) && isTekst(waarde.streefdatum);
}

function isSpaarbijdrage(waarde: unknown): waarde is Spaarbijdrage {
  return isObject(waarde) && isGetal(waarde.id) && isGetal(waarde.spaardoelId) && isGetal(waarde.rekeningId) && isTekst(waarde.datum) && isGetal(waarde.bedragInCent);
}

function isVasteLast(waarde: unknown): waarde is VasteLast {
  return (
    isObject(waarde) &&
    isGetal(waarde.id) &&
    isTekst(waarde.naam) &&
    isGetal(waarde.bedragInCent) &&
    isGetal(waarde.dag) &&
    isGetal(waarde.categorieId) &&
    isGetal(waarde.rekeningId) &&
    typeof waarde.actief === "boolean"
  );
}

/** Een budget dat bewaard werd toen budgetten nog geen id hadden, krijgt er een: 1, 2, 3 … */
function geefBudgetEenId(waarde: unknown, index: number): unknown {
  if (isObject(waarde) && waarde.id === undefined) {
    return { ...waarde, id: index + 1 };
  }
  return waarde;
}

/** Een lijst uit localStorage: is het geen array, dan een lege lijst. */
function alsLijst(waarde: unknown): unknown[] {
  return Array.isArray(waarde) ? waarde : [];
}

/** De gegevens uit localStorage halen; is er niets (of iets onleesbaars), dan de demogegevens. */
function laad(): Gegevens {
  try {
    const bewaard: unknown = JSON.parse(localStorage.getItem(BEWAARSLEUTEL) ?? "null");
    if (isObject(bewaard)) {
      // Elke lijst filteren met haar type guard: kapotte records vallen weg, de rest blijft
      return {
        rekeningen: alsLijst(bewaard.rekeningen).filter(isRekening),
        categorieen: alsLijst(bewaard.categorieen).filter(isCategorie),
        transacties: alsLijst(bewaard.transacties).filter(isTransactie),
        budgetten: alsLijst(bewaard.budgetten).map(geefBudgetEenId).filter(isBudget),
        spaardoelen: alsLijst(bewaard.spaardoelen).filter(isSpaardoel),
        spaarbijdragen: alsLijst(bewaard.spaarbijdragen).filter(isSpaarbijdrage),
        vasteLasten: alsLijst(bewaard.vasteLasten).filter(isVasteLast),
      };
    }
  } catch {
    // onleesbaar: we beginnen opnieuw met de demogegevens
  }
  return maakStartgegevens();
}

/** Alle gegevens van de app. Elke pagina leest en wijzigt dit object. */
export const gegevens: Gegevens = laad();

/** Na elke wijziging: bewaren in localStorage. */
export function bewaar(): void {
  localStorage.setItem(BEWAARSLEUTEL, JSON.stringify(gegevens));
}

/** Alles terugzetten naar de demogegevens. */
export function herstelDemo(): void {
  vervang(maakStartgegevens());
}

/** Alles wissen: een lege app, om er je eigen gegevens in te zetten. */
export function wisAlles(): void {
  vervang({ rekeningen: [], categorieen: [], transacties: [], budgetten: [], spaardoelen: [], spaarbijdragen: [], vasteLasten: [] });
}

/** Alle lijsten vervangen en bewaren. Het object `gegevens` zelf blijft hetzelfde, want elke pagina gebruikt het. */
function vervang(nieuw: Gegevens): void {
  gegevens.rekeningen = nieuw.rekeningen;
  gegevens.categorieen = nieuw.categorieen;
  gegevens.transacties = nieuw.transacties;
  gegevens.budgetten = nieuw.budgetten;
  gegevens.spaardoelen = nieuw.spaardoelen;
  gegevens.spaarbijdragen = nieuw.spaarbijdragen;
  gegevens.vasteLasten = nieuw.vasteLasten;
  bewaar();
}

/** Het volgende vrije id in een lijst: het hoogste id + 1. */
export function nieuwId(lijst: { id: number }[]): number {
  return lijst.reduce((hoogste, item) => Math.max(hoogste, item.id), 0) + 1;
}

bewaar();
