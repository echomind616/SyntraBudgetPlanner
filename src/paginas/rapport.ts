// Moniva — pagina Rapport: uitgaven per categorie en de laatste zes maanden
import { maandTotalen, uitgavenPerCategorie } from "../berekeningen.ts";
import { formatteerBedrag, formatteerMaand, huidigeMaand, verschuifMaand } from "../formatteer.ts";
import { legeRegel, maak, zoek } from "../dom.ts";

const kiesMaand = zoek<HTMLInputElement>("#ra-maand");

function tekenCategorieen(maand: string): void {
  const lijst = zoek<HTMLElement>("#ra-categorieen");
  lijst.replaceChildren();
  zoek<HTMLElement>("#ra-titel").textContent = `Uitgaven per categorie · ${formatteerMaand(maand)}`;

  const regels = uitgavenPerCategorie(maand);
  const totaal = regels.reduce((som, regel) => som + regel.bedragInCent, 0);
  if (regels.length === 0) {
    lijst.append(legeRegel("Geen uitgaven in deze maand."));
    return;
  }
  for (const regel of regels) {
    const procent = Math.round((regel.bedragInCent / totaal) * 100);
    const li = maak("li", "");
    const kop = maak("div", "mb-1 flex justify-between text-sm");
    kop.append(maak("span", "font-medium", regel.categorie.naam), maak("span", "text-grijs", `${formatteerBedrag(regel.bedragInCent)} · ${procent}%`));
    const balk = maak("div", "h-2 overflow-hidden rounded-full bg-papier");
    const vulling = maak("div", "h-full rounded-full");
    vulling.style.width = `${procent}%`;
    vulling.style.backgroundColor = regel.categorie.kleur;
    balk.append(vulling);
    li.append(kop, balk);
    lijst.append(li);
  }
  const som = maak("li", "flex justify-between border-t border-lijn pt-3 font-semibold");
  som.append(maak("span", "", "Totaal"), maak("span", "", formatteerBedrag(totaal)));
  lijst.append(som);
}

function tekenMaanden(): void {
  const tabel = zoek<HTMLElement>("#ra-maanden");
  tabel.replaceChildren();
  // De klassieke for: we hebben het nummer nodig om terug te tellen (Roast & Co. 3.2)
  for (let i = 0; i < 6; i++) {
    const maand = verschuifMaand(huidigeMaand(), -i);
    const totalen = maandTotalen(maand);
    const rij = document.createElement("tr");
    rij.append(
      maak("td", "capitalize", formatteerMaand(maand)),
      maak("td", "text-right whitespace-nowrap", formatteerBedrag(totalen.inkomsten)),
      maak("td", "text-right whitespace-nowrap", formatteerBedrag(totalen.uitgaven)),
      maak("td", `text-right font-semibold whitespace-nowrap ${totalen.netto < 0 ? "text-fout" : "text-goed"}`, formatteerBedrag(totalen.netto)),
    );
    tabel.append(rij);
  }
}

export function tekenRapport(): void {
  if (kiesMaand.value === "") {
    kiesMaand.value = huidigeMaand();
  }
  tekenCategorieen(kiesMaand.value);
  tekenMaanden();
}

export function startRapport(): void {
  kiesMaand.addEventListener("change", tekenRapport);
}
