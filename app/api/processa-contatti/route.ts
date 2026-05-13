import { NextResponse } from "next/server";
import {
  processaWorkbook,
  dedupContatti,
  colonneDisponibiliDa,
  defaultMapping,
  type ContattoNormalizzato,
} from "@/lib/contatti";

export const runtime = "nodejs";
export const maxDuration = 60;

const ESTENSIONI_VALIDE = [".xlsx", ".xls", ".csv"];

function estensione(nome: string): string {
  const i = nome.lastIndexOf(".");
  return i >= 0 ? nome.slice(i).toLowerCase() : "";
}

export async function POST(req: Request) {
  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Body multipart/form-data atteso." },
      { status: 400 },
    );
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json(
      { error: "Nessun file caricato." },
      { status: 400 },
    );
  }

  for (const f of files) {
    if (f.name.toLowerCase().endsWith(".numbers")) {
      return NextResponse.json(
        {
          error:
            "I file .numbers non sono supportati nella web app. Convertili in Excel da Numbers: File → Esporta in → Excel.",
        },
        { status: 400 },
      );
    }
    if (!ESTENSIONI_VALIDE.includes(estensione(f.name))) {
      return NextResponse.json(
        {
          error: `Formato non supportato: ${f.name}. Usa .xlsx, .xls o .csv.`,
        },
        { status: 400 },
      );
    }
  }

  let totaleCaricati = 0;
  const tutti: ContattoNormalizzato[] = [];

  for (const f of files) {
    const buf = Buffer.from(await f.arrayBuffer());
    try {
      const res = processaWorkbook(buf, f.name);
      totaleCaricati += res.totaleRighe;
      tutti.push(...res.contatti);
    } catch (err: any) {
      return NextResponse.json(
        {
          error: `Errore leggendo "${f.name}": ${err?.message ?? "file non valido"}`,
        },
        { status: 400 },
      );
    }
  }

  const validi = tutti.length;
  const { uniques, duplicati } = dedupContatti(tutti);
  const colonneDisponibili = colonneDisponibiliDa(uniques);
  const dm = defaultMapping(colonneDisponibili);

  return NextResponse.json({
    contatti: uniques,
    colonneDisponibili,
    defaultMapping: dm,
    stats: {
      totaleCaricati,
      validi,
      duplicatiRimossi: duplicati,
      contattiFinali: uniques.length,
    },
  });
}
