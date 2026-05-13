"use client";

import { clsx } from "clsx";
import type { RisultatoAnalisi } from "@/lib/analizzatore";

interface Props {
  risultato: RisultatoAnalisi | null;
}

function classiScore(score: number) {
  if (score >= 70)
    return {
      box: "bg-emerald-500/10 border-emerald-500/40",
      score: "text-emerald-400",
      label: "Conforme",
    };
  if (score >= 50)
    return {
      box: "bg-yellow-500/10 border-yellow-500/40",
      score: "text-yellow-400",
      label: "Da migliorare",
    };
  return {
    box: "bg-red-500/10 border-red-500/40",
    score: "text-red-400",
    label: "Non conforme",
  };
}

export function AnalisiBoxScore({ risultato }: Props) {
  if (!risultato) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-zinc-500 text-sm">
        Scrivi un messaggio e premi "Analizza il mio messaggio" per vedere il
        punteggio di conformità.
      </div>
    );
  }

  const stili = classiScore(risultato.score);

  return (
    <div className={clsx("rounded-lg border p-6", stili.box)}>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-zinc-400">
            Analisi bozza
          </div>
          <div className={clsx("text-5xl font-bold mt-1", stili.score)}>
            {risultato.score}
            <span className="text-2xl text-zinc-500">/100</span>
          </div>
          <div className="mt-1 text-sm text-zinc-300">{stili.label}</div>
        </div>
        <div className="text-right text-xs text-zinc-400">
          <div>Lunghezza</div>
          <div className="text-lg text-zinc-100 font-semibold">
            {risultato.lunghezza} car.
          </div>
        </div>
      </div>

      {risultato.problemi.length > 0 ? (
        <div className="mt-5">
          <div className="text-xs uppercase tracking-wider text-zinc-400 mb-2">
            Problemi rilevati ({risultato.problemi.length})
          </div>
          <ul className="space-y-2">
            {risultato.problemi.map((p) => (
              <li
                key={p.tipo}
                className="rounded-md border border-zinc-800/80 bg-zinc-950/40 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-zinc-100">
                    {p.etichetta}
                  </span>
                  <span
                    className={clsx(
                      "text-xs font-mono px-2 py-0.5 rounded",
                      p.livello === "grave"
                        ? "bg-red-500/15 text-red-300"
                        : p.livello === "medio"
                          ? "bg-yellow-500/15 text-yellow-300"
                          : "bg-zinc-700/40 text-zinc-300",
                    )}
                  >
                    {p.penalita}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {p.descrizione}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-5 text-sm text-emerald-300">
          Nessun problema rilevato dalle regole base. Ottimo lavoro!
        </div>
      )}
    </div>
  );
}

export function SuggerimentiBox({ risultato }: Props) {
  if (!risultato || risultato.problemi.length === 0) return null;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6">
      <div className="text-sm font-semibold text-zinc-100 mb-3">
        💡 Suggerimenti per migliorare
      </div>
      <ul className="space-y-2 text-sm text-zinc-300">
        {risultato.problemi.map((p) => (
          <li key={p.tipo} className="flex gap-2">
            <span className="text-emerald-400">→</span>
            <span>{suggerimentoPer(p.tipo)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function suggerimentoPer(tipo: string): string {
  switch (tipo) {
    case "tutto_maiuscolo":
      return "Usa il maiuscolo solo per i nomi propri: il maiuscolo continuo viene letto come urlato.";
    case "urgenza_artificiale":
      return 'Rimuovi parole come "solo oggi", "affrettati", "scade": niente pressione artificiale.';
    case "claim_aggressivi":
      return 'Sostituisci "garantito", "100%", "miracoloso" con descrizioni concrete del valore.';
    case "troppi_emoji":
      return "Mantieni al massimo 2 emoji per messaggio, posizionate con misura.";
    case "mancanza_optout":
      return 'Aggiungi una frase di opt-out tipo: "Se preferisci non ricevere più messaggi, fammelo sapere".';
    case "mancanza_riferimento":
      return "Spiega perché stai contattando questa persona (evento, acquisto, segnalazione).";
    case "mancanza_mittente":
      return "Presentati: nome e/o azienda. Senza firma il messaggio sembra spam.";
    case "lunghezza_eccessiva":
      return "Riduci a 200-500 caratteri: vai dritto al punto.";
    case "lunghezza_insufficiente":
      return "Aggiungi contesto, motivo del contatto e firma: 60 caratteri non bastano.";
    case "no_personalizzazione":
      return 'Includi [Nome] o il nome del destinatario all\'inizio: "Ciao Marco, ...".';
    case "link_sospetti":
      return "Sostituisci link bit.ly/tinyurl con il link diretto: i shortener sono spesso flaggati.";
    default:
      return "Rivedi questa parte del messaggio.";
  }
}
