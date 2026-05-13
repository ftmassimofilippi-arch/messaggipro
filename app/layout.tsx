import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MessaggiPro — Messaggi WhatsApp conformi & gestione contatti",
  description:
    "Riscrivi i tuoi messaggi WhatsApp in modo conforme alle policy Business e normalizza le liste contatti per What-Sender.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-md bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center font-bold text-zinc-950 text-sm">
                  M
                </div>
                <span className="font-bold tracking-tight text-lg">
                  MessaggiPro
                </span>
              </div>
              <nav className="text-sm text-zinc-400 flex items-center gap-4">
                <a
                  href="https://github.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-zinc-100 transition"
                >
                  GitHub
                </a>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-zinc-800/80 mt-12">
            <div className="max-w-7xl mx-auto px-6 py-6 text-xs text-zinc-500 flex justify-between">
              <span>MessaggiPro — strumenti per messaggi conformi.</span>
              <span>Conforme alle policy WhatsApp Business.</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
