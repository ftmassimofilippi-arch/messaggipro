export type LivelloProblema = "grave" | "medio" | "lieve";

export interface DefinizioneProblema {
  tipo: string;
  livello: LivelloProblema;
  penalita: number;
  etichetta: string;
  descrizione: string;
}

export const PROBLEMI_GRAVI: Record<string, DefinizioneProblema> = {
  tutto_maiuscolo: {
    tipo: "tutto_maiuscolo",
    livello: "grave",
    penalita: -25,
    etichetta: "Testo prevalentemente in MAIUSCOLO",
    descrizione:
      "Più del 30% del messaggio è scritto in maiuscolo: viene percepito come urlato.",
  },
  urgenza_artificiale: {
    tipo: "urgenza_artificiale",
    livello: "grave",
    penalita: -20,
    etichetta: "Urgenza artificiale",
    descrizione:
      'Espressioni come "solo oggi", "ultimo posto", "affrettati", "scade", "non perdere" creano una pressione non conforme alle policy WhatsApp Business.',
  },
  claim_aggressivi: {
    tipo: "claim_aggressivi",
    livello: "grave",
    penalita: -20,
    etichetta: "Claim aggressivi o promesse esagerate",
    descrizione:
      'Termini come "garantito", "miracoloso", "100%", "sicuro al" non sono ammessi nelle comunicazioni Business.',
  },
  troppi_emoji: {
    tipo: "troppi_emoji",
    livello: "grave",
    penalita: -15,
    etichetta: "Troppe emoji",
    descrizione: "Più di 3 emoji nel messaggio: rende il tono poco professionale.",
  },
};

export const PROBLEMI_MEDI: Record<string, DefinizioneProblema> = {
  mancanza_optout: {
    tipo: "mancanza_optout",
    livello: "medio",
    penalita: -15,
    etichetta: "Manca l'opt-out",
    descrizione:
      'Il messaggio non offre la possibilità di non ricevere più comunicazioni (es. "Se preferisci non ricevere più messaggi, fammelo sapere").',
  },
  mancanza_riferimento: {
    tipo: "mancanza_riferimento",
    livello: "medio",
    penalita: -15,
    etichetta: "Manca il motivo del contatto",
    descrizione:
      "Non si capisce perché stai contattando questa persona: serve un riferimento esplicito (incontro, acquisto, evento, segnalazione).",
  },
  mancanza_mittente: {
    tipo: "mancanza_mittente",
    livello: "medio",
    penalita: -10,
    etichetta: "Manca la firma del mittente",
    descrizione:
      "Il messaggio non si presenta: chi scrive? Serve una firma identificativa (nome o azienda).",
  },
};

export const PROBLEMI_LIEVI: Record<string, DefinizioneProblema> = {
  lunghezza_eccessiva: {
    tipo: "lunghezza_eccessiva",
    livello: "lieve",
    penalita: -10,
    etichetta: "Messaggio troppo lungo",
    descrizione: "Oltre i 700 caratteri il messaggio rischia di non essere letto.",
  },
  lunghezza_insufficiente: {
    tipo: "lunghezza_insufficiente",
    livello: "lieve",
    penalita: -10,
    etichetta: "Messaggio troppo breve",
    descrizione:
      "Meno di 60 caratteri: difficile fornire contesto, motivo del contatto e opt-out.",
  },
  no_personalizzazione: {
    tipo: "no_personalizzazione",
    livello: "lieve",
    penalita: -5,
    etichetta: "Nessuna personalizzazione",
    descrizione:
      'Manca il riferimento al destinatario (es. [Nome] o "Ciao Marco").',
  },
  link_sospetti: {
    tipo: "link_sospetti",
    livello: "lieve",
    penalita: -10,
    etichetta: "Link accorciati sospetti",
    descrizione:
      "Servizi come bit.ly o tinyurl vengono spesso flaggati come spam: usa link diretti.",
  },
};

export const TUTTI_I_PROBLEMI: Record<string, DefinizioneProblema> = {
  ...PROBLEMI_GRAVI,
  ...PROBLEMI_MEDI,
  ...PROBLEMI_LIEVI,
};

export const SOGLIA_CONFORMITA = 70;
