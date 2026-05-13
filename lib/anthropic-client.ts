import Anthropic from "@anthropic-ai/sdk";

let cached: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (cached) return cached;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY non impostata. Aggiungila in .env.local in locale o nelle env variables di Vercel in produzione.",
    );
  }
  cached = new Anthropic({ apiKey });
  return cached;
}

export const MODELLO_CLAUDE = "claude-sonnet-4-5-20250929";

export const SYSTEM_PROMPT_VARIANTI = `Sei un esperto di marketing conversazionale conforme alle policy WhatsApp Business.
Ricevi un messaggio scritto da un commerciale. Devi riscriverlo in 3 varianti, tutte conformi alle policy WhatsApp Business.

Le 3 varianti devono avere toni diversi:
- variante_cordiale: caloroso, personale, empatico
- variante_diretta: essenziale, breve, va al punto
- variante_informativa: focalizzato sul valore e sui contenuti

OGNI variante deve includere:
1. Saluto con [Nome] come placeholder
2. Riferimento al motivo del contatto
3. Contenuto principale
4. Opt-out cortese: "Se preferisci non ricevere più messaggi, fammelo sapere."
5. Firma con [Tuo Nome]

OGNI variante NON deve contenere:
- Urgenza artificiale, claim aggressivi, tutto maiuscolo, più di 2 emoji, link accorciati sospetti

Lunghezza ideale: 200-500 caratteri.

Rispondi SOLO in JSON valido:
{
  "variante_cordiale": "...",
  "variante_diretta": "...",
  "variante_informativa": "..."
}`;

export interface Varianti {
  variante_cordiale: string;
  variante_diretta: string;
  variante_informativa: string;
}

export function parseVariantiJSON(raw: string): Varianti {
  const first = raw.indexOf("{");
  const last = raw.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) {
    throw new Error("Risposta del modello senza JSON valido.");
  }
  const slice = raw.slice(first, last + 1);
  const parsed = JSON.parse(slice);
  const v: Varianti = {
    variante_cordiale: String(parsed.variante_cordiale ?? "").trim(),
    variante_diretta: String(parsed.variante_diretta ?? "").trim(),
    variante_informativa: String(parsed.variante_informativa ?? "").trim(),
  };
  if (
    !v.variante_cordiale ||
    !v.variante_diretta ||
    !v.variante_informativa
  ) {
    throw new Error("JSON valido ma con varianti mancanti.");
  }
  return v;
}
