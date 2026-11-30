// Moniva — gegevens bewaren in localStorage (Roast & Co. 4.4, cursus TypeScript hoofdstuk 7)
// De frontend is NIET met de database verbonden: alles staat in de browser.
import type { Gegevens } from "./types.ts";
import { maakStartgegevens } from "./startgegevens.ts";

const BEWAARSLEUTEL = "moniva-gegevens";

/** Een object waarvan je de velden nog niet kent. */
type OnbekendObject = { [sleutel: string]: unknown };

function isObject(waarde: unknown): waarde is OnbekendObject {
  return typeof waarde === "object" && waarde !== null && !Array.isArray(waarde);
}

const LIJSTEN = ["rekeningen", "categorieen", "transacties", "budgetten", "spaardoelen", "spaarbijdragen", "vasteLasten"] as const;

/** Lijkt wat uit localStorage komt op onze gegevens? Elke lijst moet een array zijn. */
function isGegevens(waarde: unknown): waarde is Gegevens {
  return isObject(waarde) && LIJSTEN.every((lijst) => Array.isArray(waarde[lijst]));
}

/** De gegevens uit localStorage halen; is er niets (of iets onleesbaars), dan de demogegevens. */
function laad(): Gegevens {
  try {
    const bewaard: unknown = JSON.parse(localStorage.getItem(BEWAARSLEUTEL) ?? "null");
    if (isGegevens(bewaard)) {
      return bewaard;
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
  const demo = maakStartgegevens();
  gegevens.rekeningen = demo.rekeningen;
  gegevens.categorieen = demo.categorieen;
  gegevens.transacties = demo.transacties;
  gegevens.budgetten = demo.budgetten;
  gegevens.spaardoelen = demo.spaardoelen;
  gegevens.spaarbijdragen = demo.spaarbijdragen;
  gegevens.vasteLasten = demo.vasteLasten;
  bewaar();
}

/** Het volgende vrije id in een lijst: het hoogste id + 1. */
export function nieuwId(lijst: { id: number }[]): number {
  return lijst.reduce((hoogste, item) => Math.max(hoogste, item.id), 0) + 1;
}

bewaar();
