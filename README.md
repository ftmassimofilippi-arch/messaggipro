# MessaggiPro

Web app Next.js 14 per generare varianti di messaggi WhatsApp conformi alle policy
Business e processare liste di contatti da Excel/CSV per l'esportazione in formato
What-Sender.

## Funzionalità

- **Tab Messaggi**: analizzatore di conformità + generatore di 3 varianti via Claude API
- **Tab Contatti**: upload Excel/CSV, normalizzazione numeri di telefono, dedup,
  mappatura colonne ed esportazione CSV What-Sender

## Stack

- Next.js 14 (App Router) + TypeScript
- TailwindCSS (dark theme)
- Anthropic SDK (server-side, modello `claude-sonnet-4-5-20250929`)
- SheetJS (`xlsx`) per Excel/CSV

## Sviluppo locale

```bash
cp .env.example .env.local
# inserire la propria ANTHROPIC_API_KEY in .env.local
npm install
npm run dev
```

App disponibile su http://localhost:3000.

## File `.numbers`

I file `.numbers` di Apple non sono supportati lato web. Esportare da Numbers in
`File → Esporta in → Excel` prima di caricare.

## Deploy

Deploy su Vercel collegato al repository GitHub. Variabile d'ambiente richiesta in
produzione:

- `ANTHROPIC_API_KEY`

```bash
vercel --prod
vercel env add ANTHROPIC_API_KEY production
```
