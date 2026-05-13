"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { analizzaMessaggio } from "@/lib/analizzatore";

interface Props {
  titolo: string;
  variante: "cordiale" | "diretta" | "informativa";
  testo: string;
}

const BG: Record<Props["variante"], string> = {
  cordiale:
    "bg-gradient-to-br from-emerald-950/70 to-zinc-900 border-emerald-900/60",
  diretta:
    "bg-gradient-to-br from-blue-950/70 to-zinc-900 border-blue-900/60",
  informativa:
    "bg-gradient-to-br from-purple-950/70 to-zinc-900 border-purple-900/60",
};

const ACCENT: Record<Props["variante"], string> = {
  cordiale: "text-emerald-300",
  diretta: "text-blue-300",
  informativa: "text-purple-300",
};

export function CardVariante({ titolo, variante, testo }: Props) {
  const [copied, setCopied] = useState(false);
  const analisi = analizzaMessaggio(testo);

  async function copia() {
    try {
      await navigator.clipboard.writeText(testo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div className={clsx("rounded-lg border p-5", BG[variante])}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-zinc-400">
            {titolo.split(" - ")[0]}
          </div>
          <div className={clsx("text-base font-semibold", ACCENT[variante])}>
            {titolo}
          </div>
        </div>
        <span
          className={clsx(
            "text-xs font-medium px-2 py-1 rounded-full",
            analisi.conforme
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-yellow-500/15 text-yellow-300",
          )}
        >
          {analisi.conforme ? "Conforme ✓" : "Da rivedere"}
        </span>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-100 selection:bg-emerald-500/30">
        {testo}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-zinc-500">
          {testo.length} caratteri • score {analisi.score}/100
        </span>
        <button
          onClick={copia}
          className="text-xs font-medium px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 transition"
        >
          {copied ? "✓ Copiato" : "📋 Copia"}
        </button>
      </div>
    </div>
  );
}
