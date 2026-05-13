"use client";

import { useState } from "react";
import { TabSwitcher, type TabKey } from "@/components/TabSwitcher";
import { TabMessaggi } from "@/components/TabMessaggi";
import { TabContatti } from "@/components/TabContatti";

export default function HomePage() {
  const [tab, setTab] = useState<TabKey>("messaggi");

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">MessaggiPro</h1>
          <p className="text-zinc-400 text-sm">
            Messaggi WhatsApp conformi alle policy & gestione contatti per
            What-Sender.
          </p>
        </div>
        <TabSwitcher active={tab} onChange={setTab} />
      </div>

      {tab === "messaggi" ? <TabMessaggi /> : <TabContatti />}
    </div>
  );
}
