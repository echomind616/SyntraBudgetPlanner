// Moniva — de map voor Netlify samenstellen
// De gebouwde site staat in de hoofdmap, tussen de broncode en de documentatie. Netlify moet alleen
// de website zelf krijgen. Dit script kopieert die bestanden naar de map netlify-site/.
// Gebruik:  npm run netlify   (bouwt eerst de site en stelt daarna de map samen)
import { cpSync, mkdirSync, rmSync } from "node:fs";

const DOEL = "netlify-site";
const WEBSITE = ["index.html", "favicon.svg", "assets", "tutorial"];

rmSync(DOEL, { recursive: true, force: true }); // de vorige versie weg
mkdirSync(DOEL);
for (const naam of WEBSITE) {
  cpSync(naam, `${DOEL}/${naam}`, { recursive: true });
}
console.log(`Klaar: ${WEBSITE.join(", ")} staan in ${DOEL}/`);
