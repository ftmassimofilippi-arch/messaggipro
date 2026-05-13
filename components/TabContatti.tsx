"use client";

import { useMemo, useRef, useState } from "react";
import { clsx } from "clsx";

interface ContattoUI {
  telefono: string;
  raw: Record<string, string>;
}

interface RispostaAPI {
  contatti: ContattoUI[];
  colonneDisponibili: string[];
  defaultMapping: Mapping;
  stats: {
    totaleCaricati: number;
    validi: number;
    duplicatiRimossi: number;
    contattiFinali: number;
  };
}

interface Mapping {
  Value1: string;
  Value2: string;
  Value3: string;
  Value4: string;
  Value5: string;
}

interface FileLocale {
  file: File;
  righeStimate?: number;
}

const ACCETTATE = ".xlsx,.xls,.csv";

export function TabContatti() {
  const [files, setFiles] = useState<FileLocale[]>([]);
  const [risultato, setRisultato] = useState<RispostaAPI | null>(null);
  const [mapping, setMapping] = useState<Mapping>({
    Value1: "",
    Value2: "",
    Value3: "",
    Value4: "",
    Value5: "",
  });
  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [alertNumbers, setAlertNumbers] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function aggiungiFile(lista: FileList | File[]) {
    const arr = Array.from(lista);
    const numbersFile = arr.some((f) => f.name.toLowerCase().endsWith(".numbers"));
    if (numbersFile) {
      setAlertNumbers(true);
    }
    const validi = arr.filter((f) => {
      const lower = f.name.toLowerCase();
      return (
        lower.endsWith(".xlsx") ||
        lower.endsWith(".xls") ||
        lower.endsWith(".csv")
      );
    });
    setFiles((prev) => [
      ...prev,
      ...validi.map((f) => ({ file: f })),
    ]);
  }

  function rimuovi(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  function reset() {
    setFiles([]);
    setRisultato(null);
    setErrore(null);
  }

  async function processa() {
    setLoading(true);
    setErrore(null);
    setRisultato(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f.file, f.file.name));
      const res = await fetch("/api/processa-contatti", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Errore HTTP ${res.status}`);
      setRisultato(data);
      setMapping(data.defaultMapping);
    } catch (err: any) {
      setErrore(err?.message ?? "Errore sconosciuto.");
    } finally {
      setLoading(false);
    }
  }

  function esporta() {
    if (!risultato) return;
    const rows = risultato.contatti.map((c) => {
      const cells = (["Value1", "Value2", "Value3", "Value4", "Value5"] as const).map(
        (k) => {
          const col = mapping[k];
          if (!col) return "";
          return (c.raw[col] ?? "").toString().replace(/[\r\n]+/g, " ").replace(/;/g, ",");
        },
      );
      return [c.telefono, ...cells].join(";");
    });
    const header = "Number;Value1;Value2;Value3;Value4;Value5\r\n";
    const csv = "﻿" + header + rows.join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const data = new Date();
    const ymd = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `contatti_whatsender_${ymd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  const opzioniColonne = useMemo(
    () => [{ value: "", label: "(vuoto)" }].concat(
      (risultato?.colonneDisponibili ?? []).map((c) => ({ value: c, label: c })),
    ),
    [risultato?.colonneDisponibili],
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Processa contatti per What-Sender
        </h2>
        <p className="text-zinc-400 text-sm mt-1">
          Carica i tuoi file Excel/CSV: normalizziamo numeri di telefono,
          rimuoviamo i duplicati e generiamo il CSV pronto per What-Sender.
        </p>
      </div>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
          1. Carica file
        </h3>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files?.length) aggiungiFile(e.dataTransfer.files);
          }}
          className={clsx(
            "rounded-lg border-2 border-dashed p-8 text-center transition",
            dragOver
              ? "border-emerald-500 bg-emerald-500/5"
              : "border-zinc-800 bg-zinc-900/40",
          )}
        >
          <p className="text-sm text-zinc-300">
            Trascina qui i file oppure
          </p>
          <button
            onClick={() => inputRef.current?.click()}
            className="mt-3 px-4 py-2 rounded-md text-sm font-medium bg-zinc-800 hover:bg-zinc-700 transition"
          >
            📂 Carica file (Excel/CSV)
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCETTATE + ",.numbers"}
            className="hidden"
            onChange={(e) => {
              if (e.target.files) aggiungiFile(e.target.files);
              e.target.value = "";
            }}
          />
          <p className="text-xs text-zinc-500 mt-3">
            Formati supportati: <strong>.xlsx, .xls, .csv</strong>.
          </p>
        </div>

        {alertNumbers && (
          <div className="rounded-md border border-yellow-500/40 bg-yellow-500/10 text-yellow-200 text-sm p-3 flex items-start justify-between gap-3">
            <span>
              I file <strong>.numbers</strong> non sono supportati nella web
              app. Convertili in Excel da Numbers:{" "}
              <code>File → Esporta in → Excel</code>.
            </span>
            <button
              onClick={() => setAlertNumbers(false)}
              className="text-xs text-yellow-300 hover:text-yellow-100"
            >
              ✕
            </button>
          </div>
        )}

        {files.length > 0 && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900 divide-y divide-zinc-800">
            {files.map((f, i) => (
              <div
                key={`${f.file.name}-${i}`}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-zinc-100">{f.file.name}</div>
                  <div className="text-xs text-zinc-500">
                    {(f.file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <button
                  onClick={() => rimuovi(i)}
                  className="text-xs text-zinc-400 hover:text-red-400"
                >
                  ✕ Rimuovi
                </button>
              </div>
            ))}
            <div className="px-4 py-2 text-right">
              <button
                onClick={reset}
                className="text-xs text-zinc-400 hover:text-red-400"
              >
                🗑 Rimuovi tutti
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
          2. Processa
        </h3>
        <button
          onClick={processa}
          disabled={files.length === 0 || loading}
          className="w-full px-4 py-3 rounded-md font-semibold text-sm bg-emerald-500 hover:bg-emerald-400 text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          {loading ? "⏳ Sto processando…" : "⚙️ Processa Contatti"}
        </button>
        {errore && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 text-red-200 text-sm p-3">
            {errore}
          </div>
        )}
      </section>

      {risultato && (
        <>
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
              3. Riepilogo
            </h3>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <Stat label="Totale caricati" valore={risultato.stats.totaleCaricati} />
              <Stat label="Validi" valore={risultato.stats.validi} />
              <Stat
                label="Duplicati rimossi"
                valore={risultato.stats.duplicatiRimossi}
              />
              <Stat
                label="Contatti finali"
                valore={risultato.stats.contattiFinali}
                evidenzia
              />
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
              4. Mappa colonne
            </h3>
            <div className="rounded-lg border border-purple-500/40 bg-purple-500/10 text-purple-100 text-sm p-3">
              In What-Sender le variabili nel messaggio si scrivono come{" "}
              <code>@value1</code>, <code>@value2</code>, …{" "}
              <code>@value5</code>. Mappa qui sotto a quale colonna corrisponde
              ciascuna variabile.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(["Value1", "Value2", "Value3", "Value4", "Value5"] as const).map(
                (k) => (
                  <label key={k} className="block">
                    <span className="text-xs text-zinc-400">{k}</span>
                    <select
                      value={mapping[k]}
                      onChange={(e) =>
                        setMapping((m) => ({ ...m, [k]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500/60"
                    >
                      {opzioniColonne.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ),
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
              5. Esporta
            </h3>
            <button
              onClick={esporta}
              className="w-full px-4 py-3 rounded-md font-semibold text-sm bg-blue-500 hover:bg-blue-400 text-zinc-50 transition"
            >
              💾 Esporta in formato What-Sender (.csv)
            </button>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({
  label,
  valore,
  evidenzia,
}: {
  label: string;
  valore: number;
  evidenzia?: boolean;
}) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-zinc-400">
        {label}
      </div>
      <div
        className={clsx(
          "mt-1 font-bold tracking-tight",
          evidenzia ? "text-emerald-400 text-4xl" : "text-zinc-100 text-2xl",
        )}
      >
        {valore}
      </div>
    </div>
  );
}
