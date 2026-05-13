"use client";

import { useState } from "react";

export function LineeGuida() {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-3 flex items-center justify-between text-left"
      >
        <span className="font-medium text-zinc-100">
          📖 Linee guida per scrivere messaggi conformi
        </span>
        <span className="text-zinc-400 text-sm">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1 text-sm text-zinc-300 leading-relaxed space-y-3">
          <p>
            WhatsApp Business e le buone pratiche di outbound impongono regole
            chiare. Un messaggio conforme:
          </p>
          <ul className="list-disc list-inside space-y-1 text-zinc-300">
            <li>
              <strong>Si presenta</strong>: il destinatario deve capire chi
              scrive (nome + eventualmente azienda).
            </li>
            <li>
              <strong>Esplicita il motivo del contatto</strong> (un evento, un
              acquisto, una richiesta precedente).
            </li>
            <li>
              <strong>Offre un opt-out</strong>: "Se preferisci non ricevere
              più messaggi, fammelo sapere".
            </li>
            <li>
              <strong>Personalizza</strong> con il nome del destinatario (anche
              come placeholder <code>[Nome]</code>).
            </li>
            <li>
              <strong>Resta tra 200 e 500 caratteri</strong> tipici: né troppo
              corto né muri di testo.
            </li>
            <li>
              <strong>Niente urgenza artificiale</strong>: evita "solo oggi",
              "ultimo posto", "non perdere", "scade".
            </li>
            <li>
              <strong>Niente claim aggressivi</strong>: "garantito",
              "miracoloso", "100%" non passano.
            </li>
            <li>
              <strong>Massimo 2-3 emoji</strong> e <strong>niente
              MAIUSCOLO</strong> continuo.
            </li>
            <li>
              <strong>Niente link accorciati</strong> (bit.ly, tinyurl): usa
              link diretti e leggibili.
            </li>
          </ul>
          <p className="text-zinc-400 text-xs">
            L'analizzatore di MessaggiPro assegna penalità a queste regole e
            calcola uno score 0-100. Un messaggio si considera{" "}
            <strong>conforme</strong> quando lo score è ≥ 70.
          </p>
        </div>
      )}
    </div>
  );
}
