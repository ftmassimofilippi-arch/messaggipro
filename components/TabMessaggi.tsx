"use client";

import { useState } from "react";
import { analizzaMessaggio, type RisultatoAnalisi } from "@/lib/analizzatore";
import { CardVariante } from "./CardVariante";
import { AnalisiBoxScore, SuggerimentiBox } from "./AnalisiBoxScore";
import { LineeGuida } from "./LineeGuida";

interface VariantiAPI {
  variante_cordiale: string;
  variante_diretta: string;
  variante_informativa: string;
}

export function TabMessaggi() {
  const [messaggio, setMessaggio] = useState("");
  const [analisi, setAnalisi] = useState<RisultatoAnalisi | null>(null);
  const [varianti, setVarianti] = useState<VariantiAPI | null>(null);
  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function analizza() {
    setAnalisi(analizzaMessaggio(messaggio));
  }

  async function generaVarianti() {
    setErrore(null);
    setLoading(true);
    try {
      const res = await fetch("/api/genera-varianti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messaggio }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Errore HTTP ${res.status}`);
      }
      setVarianti(data.varianti);
      if (!analisi) setAnalisi(analizzaMessaggio(messaggio));
    } catch (err: any) {
      setErrore(err?.message ?? "Errore sconosciuto.");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = messaggio.trim().length > 0 && !loading;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Riscrivi il tuo messaggio in modo conforme
          </h2>
          <p className="text-zinc-400 text-sm mt-1">
            Incolla qui sotto la bozza che vorresti mandare: ti restituiamo
            analisi e tre varianti pronte all'uso.
          </p>
        </div>

        <textarea
          value={messaggio}
          onChange={(e) => setMessaggio(e.target.value)}
          placeholder="Scrivi qui il messaggio che vorresti mandare..."
          rows={10}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 p-4 text-sm leading-relaxed focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 resize-y"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={analizza}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-md font-medium text-sm bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            📊 Analizza il mio messaggio
          </button>
          <button
            onClick={generaVarianti}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-md font-semibold text-sm bg-emerald-500 hover:bg-emerald-400 text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {loading ? "Generazione in corso…" : "Genera 3 Varianti Conformi"}
          </button>
        </div>

        {errore && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 text-red-200 text-sm p-3">
            {errore}
          </div>
        )}

        <LineeGuida />
      </section>

      <section className="space-y-4">
        <AnalisiBoxScore risultato={analisi} />
        <SuggerimentiBox risultato={analisi} />

        {varianti && (
          <div className="space-y-3">
            <CardVariante
              titolo="Variante 1 - Cordiale"
              variante="cordiale"
              testo={varianti.variante_cordiale}
            />
            <CardVariante
              titolo="Variante 2 - Diretta"
              variante="diretta"
              testo={varianti.variante_diretta}
            />
            <CardVariante
              titolo="Variante 3 - Informativa"
              variante="informativa"
              testo={varianti.variante_informativa}
            />
          </div>
        )}

        {loading && !varianti && (
          <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-sm text-zinc-400">
            Sto generando 3 varianti conformi via Claude…
          </div>
        )}
      </section>
    </div>
  );
}
