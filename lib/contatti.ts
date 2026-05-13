import * as XLSX from "xlsx";

export interface ContattoNormalizzato {
  telefono: string;
  raw: Record<string, string>;
}

export interface RisultatoProcessing {
  contatti: ContattoNormalizzato[];
  colonneDisponibili: string[];
  stats: {
    totaleCaricati: number;
    validi: number;
    duplicatiRimossi: number;
    contattiFinali: number;
  };
  defaultMapping: {
    Value1: string;
    Value2: string;
    Value3: string;
    Value4: string;
    Value5: string;
  };
}

const KEYWORD_TELEFONO = [
  "telefono",
  "phone",
  "number",
  "tel",
  "cellulare",
  "mobile",
  "numero",
];

const KEYWORD_NOME = ["nome", "name", "first"];
const KEYWORD_NOME_ESCLUSE = ["cognome", "segmento", "azienda", "evento"];
const KEYWORD_COGNOME = ["cognome", "lastname", "surname", "last name"];

export function normalizzaTelefono(raw: unknown): string {
  if (raw == null) return "";
  let s = String(raw).trim();
  if (!s) return "";
  if (s.endsWith(".0")) s = s.slice(0, -2);
  s = s.replace(/[\s\-().]/g, "");
  s = s.replace(/^\+/, "");
  s = s.replace(/[^\d]/g, "");
  if (!s) return "";
  if (s.startsWith("0039")) {
    s = "39" + s.slice(4);
  } else if (s.startsWith("39") && s.length >= 11) {
    // already prefixed
  } else if (s.length === 10 && s.startsWith("3")) {
    s = "39" + s;
  } else if (s.startsWith("0")) {
    s = "39" + s.replace(/^0+/, "");
  }
  return s;
}

export function normalizzaNome(raw: unknown): string {
  if (raw == null) return "";
  const s = String(raw).trim();
  if (!s) return "";
  return s
    .toLocaleLowerCase("it-IT")
    .split(/(\s+|['’\-])/)
    .map((parte) => {
      if (!parte || /^[\s'’\-]+$/.test(parte)) return parte;
      return parte.charAt(0).toLocaleUpperCase("it-IT") + parte.slice(1);
    })
    .join("");
}

function isTitoloRiga(row: unknown[]): boolean {
  const popolate = row.filter((v) => v != null && String(v).trim() !== "");
  return popolate.length === 1 && row.length > 1;
}

function trovaIndiceColonna(
  headers: string[],
  keyword: string[],
  esclusioni: string[] = [],
): number {
  return headers.findIndex((h) => {
    const lower = (h || "").toLowerCase();
    if (esclusioni.some((e) => lower.includes(e))) return false;
    return keyword.some((k) => lower.includes(k));
  });
}

function ehTelefonoFallback(valori: string[]): boolean {
  const validi = valori.filter((v) => {
    const norm = normalizzaTelefono(v);
    return norm.length >= 9 && norm.length <= 13;
  });
  return valori.length > 0 && validi.length / valori.length >= 0.6;
}

interface ParseRisultato {
  contatti: ContattoNormalizzato[];
  totaleRighe: number;
}

function parseRighe(
  rows: unknown[][],
  sourceFile: string,
): ParseRisultato {
  if (rows.length === 0) return { contatti: [], totaleRighe: 0 };

  let start = 0;
  if (rows.length > 1 && isTitoloRiga(rows[0])) {
    start = 1;
  }

  const headerRow = rows[start] || [];
  const headers: string[] = headerRow.map((c) =>
    c == null ? "" : String(c).trim(),
  );
  const dataRows = rows.slice(start + 1).filter((r) =>
    r.some((c) => c != null && String(c).trim() !== ""),
  );

  let idxTel = trovaIndiceColonna(headers, KEYWORD_TELEFONO);
  let idxNome = trovaIndiceColonna(headers, KEYWORD_NOME, KEYWORD_NOME_ESCLUSE);
  const idxCog = trovaIndiceColonna(headers, KEYWORD_COGNOME);

  if (idxTel === -1) {
    for (let c = 0; c < headers.length; c++) {
      const colVals = dataRows.map((r) => String(r[c] ?? "").trim());
      if (ehTelefonoFallback(colVals)) {
        idxTel = c;
        break;
      }
    }
  }

  if (idxNome === -1) {
    for (let c = 0; c < headers.length; c++) {
      if (c === idxTel) continue;
      const colVals = dataRows.map((r) => String(r[c] ?? "").trim());
      const testuali = colVals.filter(
        (v) => v && !/^[\d+\-\s().]+$/.test(v),
      );
      if (testuali.length / Math.max(colVals.length, 1) >= 0.6) {
        idxNome = c;
        break;
      }
    }
  }

  const contatti: ContattoNormalizzato[] = [];

  for (const row of dataRows) {
    const telGrezzo = idxTel >= 0 ? row[idxTel] : "";
    const tel = normalizzaTelefono(telGrezzo);
    if (!tel || tel.length < 9 || tel.length > 13) continue;

    const rawMap: Record<string, string> = { _file: sourceFile };
    for (let i = 0; i < headers.length; i++) {
      const h = headers[i] || `col_${i + 1}`;
      rawMap[h] = String(row[i] ?? "").trim();
    }

    if (idxNome >= 0 && idxCog >= 0) {
      const n = normalizzaNome(row[idxNome]);
      const c = normalizzaNome(row[idxCog]);
      const combined = [n, c].filter(Boolean).join(" ").trim();
      if (combined) rawMap["__NomeCompleto"] = combined;
      if (n) rawMap[headers[idxNome] || "Nome"] = n;
      if (c) rawMap[headers[idxCog] || "Cognome"] = c;
    } else if (idxNome >= 0) {
      const n = normalizzaNome(row[idxNome]);
      if (n) rawMap[headers[idxNome] || "Nome"] = n;
    }

    contatti.push({ telefono: tel, raw: rawMap });
  }

  return { contatti, totaleRighe: dataRows.length };
}

export function processaWorkbook(
  buffer: Buffer | ArrayBuffer,
  sourceFile: string,
): ParseRisultato {
  const wb = XLSX.read(buffer, { type: "buffer", cellDates: false });
  const tutto: ContattoNormalizzato[] = [];
  let totale = 0;
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      raw: true,
    });
    const res = parseRighe(rows, sourceFile);
    tutto.push(...res.contatti);
    totale += res.totaleRighe;
  }
  return { contatti: tutto, totaleRighe: totale };
}

export function dedupContatti(
  contatti: ContattoNormalizzato[],
): { uniques: ContattoNormalizzato[]; duplicati: number } {
  const seen = new Set<string>();
  const uniques: ContattoNormalizzato[] = [];
  for (const c of contatti) {
    if (seen.has(c.telefono)) continue;
    seen.add(c.telefono);
    uniques.push(c);
  }
  return { uniques, duplicati: contatti.length - uniques.length };
}

export function colonneDisponibiliDa(
  contatti: ContattoNormalizzato[],
): string[] {
  const set = new Set<string>();
  for (const c of contatti) {
    for (const k of Object.keys(c.raw)) {
      if (k.startsWith("_") || k.startsWith("__")) continue;
      set.add(k);
    }
  }
  return Array.from(set);
}

export function defaultMapping(colonne: string[]): {
  Value1: string;
  Value2: string;
  Value3: string;
  Value4: string;
  Value5: string;
} {
  const nome =
    colonne.find((c) => c.toLowerCase().includes("nome")) || "";
  const cognome =
    colonne.find((c) => c.toLowerCase().includes("cognome")) || "";
  return {
    Value1: nome,
    Value2: cognome,
    Value3: "",
    Value4: "",
    Value5: "",
  };
}

export type Mapping = {
  Value1: string;
  Value2: string;
  Value3: string;
  Value4: string;
  Value5: string;
};

export function esportaWhatSender(
  contatti: ContattoNormalizzato[],
  mapping: Mapping,
): string {
  const header = "Number;Value1;Value2;Value3;Value4;Value5\r\n";
  const righe = contatti.map((c) => {
    const v1 = mapping.Value1 ? c.raw[mapping.Value1] ?? "" : "";
    const v2 = mapping.Value2 ? c.raw[mapping.Value2] ?? "" : "";
    const v3 = mapping.Value3 ? c.raw[mapping.Value3] ?? "" : "";
    const v4 = mapping.Value4 ? c.raw[mapping.Value4] ?? "" : "";
    const v5 = mapping.Value5 ? c.raw[mapping.Value5] ?? "" : "";
    return [c.telefono, v1, v2, v3, v4, v5]
      .map((v) => sanitizzaCella(String(v)))
      .join(";");
  });
  return "﻿" + header + righe.join("\r\n");
}

function sanitizzaCella(v: string): string {
  const s = v.replace(/[\r\n]+/g, " ").replace(/;/g, ",").trim();
  return s;
}
