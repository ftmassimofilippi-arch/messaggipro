import { NextResponse } from "next/server";
import {
  getAnthropicClient,
  MODELLO_CLAUDE,
  SYSTEM_PROMPT_VARIANTI,
  parseVariantiJSON,
} from "@/lib/anthropic-client";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  let body: { messaggio?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON non valido." },
      { status: 400 },
    );
  }

  const messaggio = (body.messaggio ?? "").trim();
  if (!messaggio) {
    return NextResponse.json(
      { error: "Campo 'messaggio' obbligatorio." },
      { status: 400 },
    );
  }
  if (messaggio.length > 4000) {
    return NextResponse.json(
      { error: "Messaggio troppo lungo (max 4000 caratteri)." },
      { status: 400 },
    );
  }

  let client;
  try {
    client = getAnthropicClient();
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message ?? "Configurazione API mancante." },
      { status: 500 },
    );
  }

  try {
    const resp = await client.messages.create({
      model: MODELLO_CLAUDE,
      max_tokens: 1500,
      system: SYSTEM_PROMPT_VARIANTI,
      messages: [
        {
          role: "user",
          content: `MESSAGGIO ORIGINALE: ${messaggio}\n\nGenera le 3 varianti conformi.`,
        },
      ],
    });

    const textBlocks = resp.content
      .filter((b: any) => b.type === "text")
      .map((b: any) => b.text)
      .join("\n");

    const varianti = parseVariantiJSON(textBlocks);
    return NextResponse.json({ varianti });
  } catch (err: any) {
    const status = err?.status ?? 500;
    return NextResponse.json(
      {
        error:
          err?.message ?? "Errore durante la generazione delle varianti.",
      },
      { status },
    );
  }
}
