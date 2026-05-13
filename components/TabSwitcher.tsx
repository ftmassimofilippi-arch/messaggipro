"use client";

import { clsx } from "clsx";

export type TabKey = "messaggi" | "contatti";

interface Props {
  active: TabKey;
  onChange: (t: TabKey) => void;
}

export function TabSwitcher({ active, onChange }: Props) {
  return (
    <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
      <button
        onClick={() => onChange("messaggi")}
        className={clsx(
          "px-4 py-2 text-sm font-medium rounded-md transition",
          active === "messaggi"
            ? "bg-emerald-500 text-zinc-950"
            : "text-zinc-300 hover:text-zinc-50",
        )}
      >
        ✍️ Messaggi
      </button>
      <button
        onClick={() => onChange("contatti")}
        className={clsx(
          "px-4 py-2 text-sm font-medium rounded-md transition",
          active === "contatti"
            ? "bg-emerald-500 text-zinc-950"
            : "text-zinc-300 hover:text-zinc-50",
        )}
      >
        📇 Contatti
      </button>
    </div>
  );
}
