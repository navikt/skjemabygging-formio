// Sendinn global translations per language, keyed by bokmål text. The handlers serve them as published
// translations and add them to the latest global translations.
const en: Record<string, string> = {
  'Hvem gjelder innsendingen for?': 'Who is the submission for?',
  'Person som har fødselsnummer eller d-nummer': 'Person with a national identity number',
  'Person som ikke har fødselsnummer eller d-nummer': 'Person without a national identity number',
  'Har du vært i kontakt med Nav om saken?': 'Have you contacted Nav about the case?',
  'Kontroller opplysningene': 'Check your answers',
  'Prøv igjen': 'Try again',
  'Ettersend dokumentasjon til {{title}}': 'Submit additional documentation for {{title}}',
  'Send dokumenter til Nav': 'Send documents to Nav',
  'Send inn dokumentasjon til skjema': 'Submit documentation for a form',
  'Send inn etterspurt dokumentasjon til skjema': 'Submit requested documentation for a form',
  'Send inn etterspurt dokumentasjon': 'Submit requested documentation',
  'Send inn etterspurt dokumentasjon fra varsel': 'Submit requested documentation from a notification',
  'Beklager, fant ikke siden': 'Sorry, we could not find the page',
  'Gå til forsiden': 'Go to the front page',
};

const nn: Record<string, string> = {
  'Hvem gjelder innsendingen for?': 'Kven gjeld innsendinga for?',
  'Person som har fødselsnummer eller d-nummer': 'Person som har fødselsnummer eller d-nummer',
  'Person som ikke har fødselsnummer eller d-nummer': 'Person som ikkje har fødselsnummer eller d-nummer',
  'Har du vært i kontakt med Nav om saken?': 'Har du vore i kontakt med Nav om saka?',
  'Kontroller opplysningene': 'Kontroller opplysningane',
  'Prøv igjen': 'Prøv igjen',
  'Ettersend dokumentasjon til {{title}}': 'Ettersend dokumentasjon til {{title}}',
  'Send dokumenter til Nav': 'Send dokument til Nav',
  'Send inn dokumentasjon til skjema': 'Send inn dokumentasjon til skjema',
  'Send inn etterspurt dokumentasjon til skjema': 'Send inn etterspurd dokumentasjon til skjema',
  'Send inn etterspurt dokumentasjon': 'Send inn etterspurd dokumentasjon',
  'Send inn etterspurt dokumentasjon fra varsel': 'Send inn etterspurd dokumentasjon frå varsel',
  'Beklager, fant ikke siden': 'Beklagar, fann ikkje sida',
  'Gå til forsiden': 'Gå til framsida',
};

const publishedGlobalTranslations: Record<string, Record<string, string>> = { en, nn };

export default publishedGlobalTranslations;
