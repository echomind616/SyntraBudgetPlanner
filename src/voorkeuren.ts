// Moniva — welke blokken van het overzicht je wilt zien (de schakelaars van "Dashboard aanpassen")
// Dit zijn voorkeuren van de gebruiker, geen gegevens van de budgetplanner: ze staan apart in
// localStorage en hebben geen tabel in de database. We bewaren alleen de namen van de blokken die UIT staan.

const BEWAARSLEUTEL = "moniva-dashboard";

/** De namen uit localStorage halen; is er niets of iets onleesbaars, dan staat alles aan. */
function laad(): string[] {
  try {
    const bewaard: unknown = JSON.parse(localStorage.getItem(BEWAARSLEUTEL) ?? "[]");
    if (Array.isArray(bewaard)) {
      return bewaard.filter((naam): naam is string => typeof naam === "string");
    }
  } catch {
    // onleesbaar: alles staat aan
  }
  return [];
}

let verborgen: string[] = laad();

/** Staat dit blok aan? */
export function isZichtbaar(blok: string): boolean {
  return !verborgen.includes(blok);
}

/** Een blok aan- of uitzetten en dat bewaren. */
export function zetZichtbaar(blok: string, aan: boolean): void {
  verborgen = verborgen.filter((naam) => naam !== blok);
  if (!aan) {
    verborgen.push(blok);
  }
  localStorage.setItem(BEWAARSLEUTEL, JSON.stringify(verborgen));
}
