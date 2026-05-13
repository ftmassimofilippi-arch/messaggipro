export const ESEMPI_MESSAGGI_CONFORMI: string[] = [
  "Ciao [Nome], ti scrivo perché ci siamo conosciuti all'evento di Milano. Volevo lasciarti un riferimento per ricontattarmi se hai domande sul percorso di cui abbiamo parlato. Se preferisci non ricevere più messaggi, fammelo sapere. A presto, [Tuo Nome]",
  "Buongiorno [Nome], sono [Tuo Nome] di [Azienda]. Ti scrivo perché hai partecipato al webinar di martedì: ti lascio il link ai materiali. Se preferisci non ricevere più comunicazioni, basta dirmelo. Grazie!",
  "Ciao [Nome], rispetto a quanto ci siamo detti la settimana scorsa ti mando in privato la sintesi dei prossimi passi. Se invece preferisci non ricevere più messaggi, fammelo sapere senza problemi. [Tuo Nome]",
];

export function suggerimentoCasuale(): string {
  const i = Math.floor(Math.random() * ESEMPI_MESSAGGI_CONFORMI.length);
  return ESEMPI_MESSAGGI_CONFORMI[i];
}
