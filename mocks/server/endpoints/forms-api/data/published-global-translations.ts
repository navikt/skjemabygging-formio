// Sendinn global translations per language, keyed by bokmål text. The handlers serve them as published
// translations and add them to the latest global translations.
const en: Record<string, string> = {
  'Du må velge minst ett vedlegg': 'Choose at least one attachment',
  'Hvem gjelder innsendingen for?': 'Who is the submission for?',
  'Person som har fødselsnummer eller d-nummer': 'Person with a national identity number',
  'Person som ikke har fødselsnummer eller d-nummer': 'Person without a national identity number',
  'Har du vært i kontakt med Nav om saken?': 'Have you contacted Nav about the case?',
  'Ettersending til {{formNumber}} {{title}}': 'Additional documentation for {{formNumber}} {{title}}',
  'Dokumentene er ikke sendt ennå': 'The documents have not been sent yet',
  'Last ned førsteside': 'Download cover page',
  'Skriv ut førstesiden': 'Print the cover page',
  'Lager førstesiden. Vent litt.': 'Preparing the cover page. Please wait.',
  'Vi kunne ikke laste ned førstesiden. Prøv igjen.': 'We could not download the cover page. Try again.',
  'Instruksjoner for innsending': 'Instructions for submission',
  'Legg førstesiden med strekkode på toppen av dokumentene.':
    'Place the cover page with the barcode on top of the documents.',
  'Legg dokumentene i en konvolutt som du sender i posten til adressen som står på førstesiden.':
    'Put the documents in an envelope and post it to the address on the cover page.',
  'Prøv igjen': 'Try again',
  'Ettersend dokumentasjon til {{title}}': 'Submit additional documentation for {{title}}',
  'Send dokumenter til Nav': 'Send documents to Nav',
  'Send inn dokumentasjon til skjema': 'Submit documentation for a form',
  'Send inn etterspurt dokumentasjon til skjema': 'Submit requested documentation for a form',
  'Send inn etterspurt dokumentasjon': 'Submit requested documentation',
  'Send inn etterspurt dokumentasjon fra varsel': 'Submit requested documentation from a notification',
  'Beklager, fant ikke siden': 'Sorry, we could not find the page',
  'Gå til forsiden': 'Go to the front page',
  'Logg inn og send digitalt': 'Log in and submit digitally',
  'Det er enklest og raskest å sende digitalt.': 'Submitting digitally is the easiest and fastest option.',
  'Send digitalt uten å logge inn': 'Submit digitally without logging in',
  'Du laster opp dokumentene og sender dem digitalt uten å logge inn.':
    'Upload the documents and send them digitally without logging in.',
  'Send i posten': 'Send by post',
  'Du lager en førsteside som du skriver ut og sender sammen med dokumentene i posten. Du trenger ikke å logge inn.':
    'You create a cover page to print and post with the documents. You do not need to log in.',
  'Kan ikke logge inn': 'Cannot log in',
  'Velg mellom å sende i posten eller å sende digitalt uten å logge inn.':
    'Choose between sending by post or submitting digitally without logging in.',
  'Send inn på en annen måte': 'Submit another way',
  'Innsendingsmåten er ikke tilgjengelig': 'This submission method is unavailable',
  'Du kan ikke sende inn dokumentasjon på denne måten for dette skjemaet.':
    'You cannot submit documentation this way for this form.',
};

const nn: Record<string, string> = {
  'Du må velge minst ett vedlegg': 'Du må velje minst eitt vedlegg',
  'Ettersending til {{formNumber}} {{title}}': 'Ettersending til {{formNumber}} {{title}}',
  'Dokumentene er ikke sendt ennå': 'Dokumenta er ikkje sende enno',
  'Last ned førsteside': 'Last ned førsteside',
  'Skriv ut førstesiden': 'Skriv ut førstesida',
  'Lager førstesiden. Vent litt.': 'Lagar førstesida. Vent litt.',
  'Vi kunne ikke laste ned førstesiden. Prøv igjen.': 'Vi kunne ikkje laste ned førstesida. Prøv igjen.',
  'Instruksjoner for innsending': 'Instruksjonar for innsending',
  'Legg førstesiden med strekkode på toppen av dokumentene.': 'Legg førstesida med strekkode på toppen av dokumenta.',
  'Legg dokumentene i en konvolutt som du sender i posten til adressen som står på førstesiden.':
    'Legg dokumenta i ein konvolutt som du sender i posten til adressa som står på førstesida.',
  'Hvem gjelder innsendingen for?': 'Kven gjeld innsendinga for?',
  'Person som har fødselsnummer eller d-nummer': 'Person som har fødselsnummer eller d-nummer',
  'Person som ikke har fødselsnummer eller d-nummer': 'Person som ikkje har fødselsnummer eller d-nummer',
  'Har du vært i kontakt med Nav om saken?': 'Har du vore i kontakt med Nav om saka?',
  'Prøv igjen': 'Prøv igjen',
  'Ettersend dokumentasjon til {{title}}': 'Ettersend dokumentasjon til {{title}}',
  'Send dokumenter til Nav': 'Send dokument til Nav',
  'Send inn dokumentasjon til skjema': 'Send inn dokumentasjon til skjema',
  'Send inn etterspurt dokumentasjon til skjema': 'Send inn etterspurd dokumentasjon til skjema',
  'Send inn etterspurt dokumentasjon': 'Send inn etterspurd dokumentasjon',
  'Send inn etterspurt dokumentasjon fra varsel': 'Send inn etterspurd dokumentasjon frå varsel',
  'Beklager, fant ikke siden': 'Beklagar, fann ikkje sida',
  'Gå til forsiden': 'Gå til framsida',
  'Logg inn og send digitalt': 'Logg inn og send digitalt',
  'Det er enklest og raskest å sende digitalt.': 'Det er enklast og raskast å sende digitalt.',
  'Send digitalt uten å logge inn': 'Send digitalt utan å logge inn',
  'Du laster opp dokumentene og sender dem digitalt uten å logge inn.':
    'Du lastar opp dokumenta og sender dei digitalt utan å logge inn.',
  'Send i posten': 'Send i posten',
  'Du lager en førsteside som du skriver ut og sender sammen med dokumentene i posten. Du trenger ikke å logge inn.':
    'Du lagar ei førsteside som du skriv ut og sender saman med dokumenta i posten. Du treng ikkje å logge inn.',
  'Kan ikke logge inn': 'Kan ikkje logge inn',
  'Velg mellom å sende i posten eller å sende digitalt uten å logge inn.':
    'Vel mellom å sende i posten eller å sende digitalt utan å logge inn.',
  'Send inn på en annen måte': 'Send inn på ein annan måte',
  'Innsendingsmåten er ikke tilgjengelig': 'Innsendingsmåten er ikkje tilgjengeleg',
  'Du kan ikke sende inn dokumentasjon på denne måten for dette skjemaet.':
    'Du kan ikkje sende inn dokumentasjon på denne måten for dette skjemaet.',
};

const publishedGlobalTranslations: Record<string, Record<string, string>> = { en, nn };

export default publishedGlobalTranslations;
