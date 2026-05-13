import {
  PROBLEMI_GRAVI,
  PROBLEMI_MEDI,
  PROBLEMI_LIEVI,
  SOGLIA_CONFORMITA,
  type DefinizioneProblema,
} from "./policies";

export interface ProblemaRilevato {
  tipo: string;
  livello: DefinizioneProblema["livello"];
  etichetta: string;
  descrizione: string;
  penalita: number;
}

export interface RisultatoAnalisi {
  score: number;
  problemi: ProblemaRilevato[];
  conforme: boolean;
  lunghezza: number;
}

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|[\u{1F1E6}-\u{1F1FF}]|[\u{1F000}-\u{1F02F}]|[\u{1F0A0}-\u{1F0FF}]/gu;

const KEYWORD_URGENZA = [
  "solo oggi",
  "ultimo posto",
  "ultimi posti",
  "affrettati",
  "affrettatevi",
  "scade",
  "in scadenza",
  "non perdere",
  "non perdetevi",
  "ultim",
  "urgente",
];

const KEYWORD_CLAIM = [
  "garantito",
  "garantita",
  "miracoloso",
  "miracolosa",
  "100%",
  "sicuro al",
  "rivoluzionario",
  "infallibile",
];

const KEYWORD_OPTOUT = [
  "preferisci non ricevere",
  "non vuoi più ricevere",
  "non desideri ricevere",
  "fammelo sapere",
  "disiscriviti",
  "rimuoverti",
  "rimuovere dalla lista",
  "non scriverò più",
  "non scrivero piu",
];

const KEYWORD_RIFERIMENTO = [
  "ci siamo conosciuti",
  "ci siamo incontrati",
  "ci siamo visti",
  "all'evento",
  "all evento",
  "al meeting",
  "alla fiera",
  "dopo il nostro",
  "in occasione",
  "hai partecipato",
  "hai acquistato",
  "hai richiesto",
  "ti scrivo perché",
  "ti scrivo perche",
  "ti contatto perché",
  "ti contatto perche",
  "come da accordi",
  "come anticipato",
  "rispetto al",
  "rispetto a quanto",
];

const KEYWORD_PERSONALIZZAZIONE = [
  "[nome]",
  "[name]",
  "ciao ",
  "buongiorno ",
  "buonasera ",
  "salve ",
  "gentile ",
];

const KEYWORD_MITTENTE = [
  "[tuo nome]",
  "[firma]",
  "sono ",
  "mi chiamo",
  "ti scrivo da",
  "scrivo da",
  "a presto",
];

const LINK_SOSPETTI_REGEX = /\b(bit\.ly|tinyurl\.com|goo\.gl|t\.co|ow\.ly|is\.gd)\b/i;

function contieneKeyword(testo: string, keywords: string[]): boolean {
  const low = testo.toLowerCase();
  return keywords.some((k) => low.includes(k));
}

function contaCaratteriLettere(testo: string): number {
  return (testo.match(/\p{L}/gu) || []).length;
}

function contaLettereMaiuscole(testo: string): number {
  return (testo.match(/\p{Lu}/gu) || []).length;
}

function contaEmoji(testo: string): number {
  return (testo.match(EMOJI_REGEX) || []).length;
}

function aggiungiProblema(
  problemi: ProblemaRilevato[],
  def: DefinizioneProblema,
  descrizioneOverride?: string,
) {
  problemi.push({
    tipo: def.tipo,
    livello: def.livello,
    etichetta: def.etichetta,
    descrizione: descrizioneOverride ?? def.descrizione,
    penalita: def.penalita,
  });
}

export function analizzaMessaggio(testoGrezzo: string): RisultatoAnalisi {
  const testo = (testoGrezzo ?? "").trim();
  const problemi: ProblemaRilevato[] = [];

  if (testo.length === 0) {
    return {
      score: 0,
      problemi: [],
      conforme: false,
      lunghezza: 0,
    };
  }

  const lettere = contaCaratteriLettere(testo);
  const maiuscole = contaLettereMaiuscole(testo);
  if (lettere > 0 && maiuscole / lettere > 0.3) {
    aggiungiProblema(problemi, PROBLEMI_GRAVI.tutto_maiuscolo);
  }

  if (contieneKeyword(testo, KEYWORD_URGENZA)) {
    aggiungiProblema(problemi, PROBLEMI_GRAVI.urgenza_artificiale);
  }

  if (contieneKeyword(testo, KEYWORD_CLAIM)) {
    aggiungiProblema(problemi, PROBLEMI_GRAVI.claim_aggressivi);
  }

  const numEmoji = contaEmoji(testo);
  if (numEmoji > 3) {
    aggiungiProblema(problemi, PROBLEMI_GRAVI.troppi_emoji);
  }

  if (!contieneKeyword(testo, KEYWORD_OPTOUT)) {
    aggiungiProblema(problemi, PROBLEMI_MEDI.mancanza_optout);
  }

  if (!contieneKeyword(testo, KEYWORD_RIFERIMENTO)) {
    aggiungiProblema(problemi, PROBLEMI_MEDI.mancanza_riferimento);
  }

  if (!contieneKeyword(testo, KEYWORD_MITTENTE)) {
    aggiungiProblema(problemi, PROBLEMI_MEDI.mancanza_mittente);
  }

  if (testo.length > 700) {
    aggiungiProblema(problemi, PROBLEMI_LIEVI.lunghezza_eccessiva);
  } else if (testo.length < 60) {
    aggiungiProblema(problemi, PROBLEMI_LIEVI.lunghezza_insufficiente);
  }

  if (!contieneKeyword(testo, KEYWORD_PERSONALIZZAZIONE)) {
    aggiungiProblema(problemi, PROBLEMI_LIEVI.no_personalizzazione);
  }

  if (LINK_SOSPETTI_REGEX.test(testo)) {
    aggiungiProblema(problemi, PROBLEMI_LIEVI.link_sospetti);
  }

  const penalitaTotale = problemi.reduce((acc, p) => acc + p.penalita, 0);
  const score = Math.max(0, Math.min(100, 100 + penalitaTotale));

  return {
    score,
    problemi,
    conforme: score >= SOGLIA_CONFORMITA,
    lunghezza: testo.length,
  };
}
