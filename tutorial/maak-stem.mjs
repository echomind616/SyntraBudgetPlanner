// Moniva — de stem van de twee video's maken met ElevenLabs
// Leest tutorial/stem.json en maakt per regel één mp3 in tutorial/audio/<video>/<nummer>.mp3.
// Een fragment dat al bestaat, wordt NIET opnieuw gemaakt: zo kost elke regel maar één keer tegoed.
// Wil je één regel opnieuw inspreken (bv. na een tekstwijziging), verwijder dan eerst haar mp3.
//
// Gebruik (de sleutel staat nooit in dit bestand en nooit in git):
//   PowerShell:  $env:ELEVENLABS_API_KEY="..." ; node tutorial/maak-stem.mjs
//   Git Bash:    ELEVENLABS_API_KEY="..." node tutorial/maak-stem.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SLEUTEL = process.env.ELEVENLABS_API_KEY;
const STEM = "pFZP5JQG7iQjIQuC4Bku"; // Lily: een vaste stem van ElevenLabs die Nederlands spreekt (gratis via de API)
const MODEL = "eleven_flash_v2_5"; // het voordeligste model: een half tegoed per teken

if (!SLEUTEL) {
  console.error("Zet eerst ELEVENLABS_API_KEY (zie bovenaan dit bestand).");
  process.exit(1);
}

const tekst = JSON.parse(readFileSync(new URL("./stem.json", import.meta.url), "utf8"));
let gemaakt = 0, overgeslagen = 0, kost = 0;

for (const video of ["rondleiding", "database"]) {
  const map = new URL(`./audio/${video}/`, import.meta.url);
  mkdirSync(map, { recursive: true });
  for (const [nummer, regel] of Object.entries(tekst[video])) {
    const bestand = new URL(`${nummer}.mp3`, map);
    if (existsSync(bestand)) {
      overgeslagen++;
      continue;
    }
    const antwoord = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${STEM}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": SLEUTEL, "Content-Type": "application/json" },
      // language_code: "nl" zegt dat de tekst Nederlands is, zodat de stem ze niet op zijn Engels uitspreekt
      body: JSON.stringify({ text: regel.stem, model_id: MODEL, language_code: "nl" }),
    });
    if (!antwoord.ok) {
      // Stoppen bij de eerste fout (bv. tegoed op), zodat er niets nodeloos verbruikt wordt
      console.error(`Gestopt bij ${video} ${nummer}: ${antwoord.status} ${(await antwoord.text()).slice(0, 200)}`);
      break;
    }
    writeFileSync(bestand, Buffer.from(await antwoord.arrayBuffer()));
    gemaakt++;
    kost += Number(antwoord.headers.get("character-cost") ?? 0);
    console.log(`${video} ${nummer}  (${regel.stem.length} tekens)`);
  }
}
console.log(`Klaar: ${gemaakt} gemaakt, ${overgeslagen} bestonden al, ${kost} tegoed verbruikt.`);
