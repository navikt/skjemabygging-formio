const VERSION_FOOTER_NB = 'Versjon: dev-local/mr-sha/forms@git-sha';
const VERSION_FOOTER_EN = 'Version: dev-local/mr-sha/forms@git-sha';

const introSectionNb = {
  label: 'Introduksjon',
  verdiliste: [{ label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', verdi: 'Ja' }],
};

const defaultStandardAlertsNb = [
  { label: '<p>Alert suksess</p>', visningsVariant: 'HTML' },
  { label: '<p>Alert error</p>', visningsVariant: 'HTML' },
  { label: '<p>HTML Blokk</p>', visningsVariant: 'HTML' },
];

const defaultAttachmentsSectionNb = {
  label: 'Vedlegg',
  verdiliste: [
    { label: 'Vedlegg', verdi: 'Jeg har levert denne dokumentasjonen tidligere' },
    { label: 'Annen dokumentasjon', verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
  ],
};

const defaultSingleSignatureSectionNb = {
  label: 'Underskrift',
  visningsVariant: 'HOLDSAMMEN',
  verdiliste: [
    { label: '', verdi: ' ' },
    { label: 'Sted og dato', verdi: ' ' },
    { label: 'Underskrift', verdi: ' ' },
    { label: 'Navn med blokkbokstaver', verdi: ' ' },
  ],
};

const multipleSignaturesSectionNb = {
  label: 'Underskrift',
  visningsVariant: 'HOLDSAMMEN',
  verdiliste: [
    { label: '', verdi: '' },
    {
      label: 'Eier',
      verdiliste: [
        { label: 'Viktig1', verdi: ' ' },
        { label: 'Sted og dato', verdi: ' ' },
        { label: 'Underskrift', verdi: ' ' },
        { label: 'Navn med blokkbokstaver', verdi: ' ' },
      ],
    },
    {
      label: 'Deleier',
      verdiliste: [
        { label: 'Viktig2', verdi: ' ' },
        { label: 'Sted og dato', verdi: ' ' },
        { label: 'Underskrift', verdi: ' ' },
        { label: 'Navn med blokkbokstaver', verdi: ' ' },
      ],
    },
  ],
};

const footerNb = (skjemanummer: string, fnr: string) => ({
  upperleft: `F.nr: ${fnr}`,
  lowerleft: `Skjemanummer: ${skjemanummer}`,
  upperRight: null,
  lowerMiddle: VERSION_FOOTER_NB,
});

const allComponentSections = (html5SelectValue: string) => [
  {
    label: 'Standard felter',
    verdiliste: [
      { label: 'Tekstfelt', verdi: 'Nav 1' },
      { label: 'Tekstområde', verdi: 'Nav 2' },
      { label: 'Tall', verdi: '1' },
      { label: 'Avkryssingsboks', verdi: 'Ja' },
      { label: 'Flervalg', verdiliste: [{ label: 'Ja' }], visningsVariant: 'PUNKTLISTE' },
      { label: 'Nedtrekksmeny (navSelect)', verdi: 'Nei' },
      { label: 'Nedtrekksmeny (select)', verdi: 'Ja' },
      { label: 'Nedtrekksmeny (select HTML5)', verdi: html5SelectValue },
      { label: 'Radiopanel', verdi: 'Ja' },
      ...defaultStandardAlertsNb,
    ],
  },
  {
    label: 'Person',
    verdiliste: [
      { label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' },
      { label: 'Fornavn', verdi: 'Ola' },
      { label: 'Etternavn', verdi: 'Nordmann' },
      { label: 'Adresse', verdi: 'c/o Annen person, Fyrstikkalléen 1, 0661 Oslo' },
      { label: 'Gyldig fra (dd.mm.åååå)', verdi: '20.10.2025' },
      { label: 'Gyldig til (dd.mm.åååå)', verdi: '20.10.2025' },
      { label: 'Vegadresse', verdi: 'Fyrstikkalléen 2' },
      { label: 'Postnummer', verdi: '0662' },
      { label: 'Poststed', verdi: 'Oslo2' },
      { label: 'Velg land', verdi: 'Norge' },
      { label: 'E-post', verdi: 'test@nav.no' },
      { label: 'Telefonnummer', verdi: '+47 21070000' },
      { label: 'Statsborgerskap', verdi: 'Norsk' },
    ],
  },
  {
    label: 'Penger og konto',
    verdiliste: [
      { label: 'Beløp', verdi: '1\u00a0000,00\u00a0NOK' },
      {
        label: 'Angi valuta og beløp',
        verdiliste: [
          { label: 'Velg valuta', verdi: 'Norsk krone (NOK)' },
          { label: 'Beløp', verdi: '2\u00a0000' },
        ],
      },
      { label: 'Kontonummer', verdi: '7658 60 05479' },
      { label: 'IBAN', verdi: 'NO83 3000 1234 567' },
      { label: 'Velg valuta', verdi: 'Svensk krone (SEK)' },
    ],
  },
  {
    label: 'Bedrift / organisasjon',
    verdiliste: [
      { label: 'Organisasjonsnummer', verdi: '889640782' },
      { label: 'Arbeidsgiver', verdi: 'Nav' },
    ],
  },
  {
    label: 'Dato og tid',
    verdiliste: [
      { label: 'Dato (dd.mm.åååå)', verdi: '01.01.2025' },
      { label: 'Klokkeslett (tt:mm)', verdi: '01:01' },
      { label: 'Månedsvelger (mm.åååå)', verdi: 'Januar 2025' },
      { label: 'Årstall', verdi: '2025' },
    ],
  },
  {
    label: 'Gruppering',
    verdiliste: [
      {
        label: 'Skjemagruppe 1',
        verdiliste: [
          { label: 'Tekstfelt skjemagruppe 1', verdi: 'Skjema 1' },
          { label: 'Skjemagruppe 2 1', verdiliste: [{ label: 'Tekstfelt skjemagruppe 2', verdi: 'Skjema 2a' }] },
          { label: 'Skjemagruppe 2 2', verdiliste: [{ label: 'Tekstfelt skjemagruppe 2', verdi: 'Skjema 2b' }] },
        ],
      },
      { label: 'Repeterende data 1', verdiliste: [{ label: 'Tekstfelt repeterende data', verdi: 'Repeat 1' }] },
      { label: 'Repeterende data 2', verdiliste: [{ label: 'Tekstfelt repeterende data', verdi: 'Repeat 2' }] },
      { label: 'Repeterende data 3', verdiliste: [{ label: 'Tekstfelt repeterende data', verdi: 'Repeat 3' }] },
    ],
  },
];

const expectedConditionalAllDigital = {
  label: 'Conditional page',
  verdiliste: [
    introSectionNb,
    {
      label: 'Page 1',
      verdiliste: [
        { label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' },
        { label: 'Avkryssingsboks', verdi: 'Ja' },
      ],
    },
    { label: 'Page 2', verdiliste: [{ label: ' Avkryssingsboks 1', verdi: 'Ja' }] },
    {
      label: 'Page 3',
      verdiliste: [
        { label: 'Avkryssingsboks 2', verdi: 'Ja' },
        { label: 'Avkryssingsboks 3', verdi: 'Ja' },
        { label: '<p>Dette er en tekst.</p>', visningsVariant: 'HTML' },
      ],
    },
  ],
  skjemanummer: 'conditional-page',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('conditional-page', '08842748500'),
};

const expectedConditionalMinimalDigital = {
  label: 'Conditional page',
  verdiliste: [
    introSectionNb,
    { label: 'Page 1', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' }] },
  ],
  skjemanummer: 'conditional-page',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('conditional-page', '08842748500'),
};

const expectedConditionalPaper = {
  label: 'Conditional page',
  verdiliste: [
    introSectionNb,
    {
      label: 'Page 1',
      verdiliste: [
        { label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' },
        { label: 'Avkryssingsboks', verdi: 'Ja' },
        { label: 'Tekstfelt', verdi: 'Nav 1' },
      ],
    },
    { label: 'Page 2', verdiliste: [{ label: 'Tekstfelt', verdi: 'Nav 1' }] },
    defaultSingleSignatureSectionNb,
  ],
  skjemanummer: 'conditional-page',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('conditional-page', '08842748500'),
};

const expectedComponentsIdentityPaper = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' }] },
    { label: 'Standard felter', verdiliste: defaultStandardAlertsNb },
    defaultAttachmentsSectionNb,
    multipleSignaturesSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '20905995783'),
};

const expectedComponentsAllPaper = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' }] },
    ...allComponentSections('0,50'),
    {
      label: 'Andre',
      verdiliste: [{ label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', verdi: 'Ja' }],
    },
    defaultAttachmentsSectionNb,
    multipleSignaturesSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '20905995783'),
};

const expectedComponentsIdentityDigital = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' }] },
    { label: 'Standard felter', verdiliste: defaultStandardAlertsNb },
    {
      label: 'Andre',
      verdiliste: [
        {
          label: 'Hvilken aktivitet søker du om støtte i forbindelse med?',
          verdi: 'Ingen relevant aktivitet registrert på meg',
        },
      ],
    },
    defaultAttachmentsSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '08842748500'),
};

const expectedComponentsAllDigital = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' }] },
    ...allComponentSections('-0,50'),
    {
      label: 'Andre',
      verdiliste: [
        { label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', verdi: 'Ja' },
        {
          label: 'Hvilken aktivitet søker du om støtte i forbindelse med?',
          verdi: 'Ingen relevant aktivitet registrert på meg',
        },
      ],
    },
    defaultAttachmentsSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '08842748500'),
};

const expectedComponentsIdentityNologin = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' }] },
    { label: 'Standard felter', verdiliste: defaultStandardAlertsNb },
    defaultAttachmentsSectionNb,
    { label: 'Underskrift', verdiliste: [{ label: 'Legitimasjon', verdi: 'Norsk pass' }] },
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '20905995783'),
};

const expectedDefaultEmptySignature = {
  label: 'Submission Type: Paper & Digital',
  verdiliste: [
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Tekstfelt', verdi: 'asdf' }] },
    {
      label: 'Vedlegg',
      verdiliste: [
        { label: 'Annen dokumentasjon', verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
      ],
    },
    defaultSingleSignatureSectionNb,
  ],
  skjemanummer: 'st-paper-digital',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('st-paper-digital', '—'),
};

const expectedOldDefaultSignature = {
  label: 'Submission Type: Paper',
  verdiliste: [
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Tekstfelt', verdi: 'asdf' }] },
    {
      label: 'Vedlegg',
      verdiliste: [
        { label: 'Nav skjema test', verdi: 'Jeg ettersender dokumentasjonen senere' },
        { label: 'Annen dokumentasjon', verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
      ],
    },
    defaultSingleSignatureSectionNb,
  ],
  skjemanummer: 'stpaper',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('stpaper', '—'),
};

const expectedMultipleSignaturesEnglish = {
  label: 'Components',
  verdiliste: [
    {
      label: 'Introduction',
      verdiliste: [{ label: 'I confirm that I will answer as accurately as I can.', verdi: 'Yes' }],
    },
    {
      label: 'Your personal information',
      verdiliste: [{ label: 'Norwegian national identification number or D number', verdi: '20905995783' }],
    },
    {
      label: 'Standard fields',
      verdiliste: [
        { label: '<p>Alert success</p>', visningsVariant: 'HTML' },
        { label: '<p>Alert error</p>', visningsVariant: 'HTML' },
        { label: '<p>HTML Block</p>', visningsVariant: 'HTML' },
      ],
    },
    {
      label: 'Attachments',
      verdiliste: [
        { label: 'Attachments', verdi: 'I have provided this documentation previously' },
        { label: 'Other documentation', verdi: 'No, I have no additional documentation to attach' },
      ],
    },
    {
      label: 'Signature',
      visningsVariant: 'HOLDSAMMEN',
      verdiliste: [
        { label: '', verdi: '' },
        {
          label: 'Eier',
          verdiliste: [
            { label: 'Viktig1', verdi: ' ' },
            { label: 'Place and date', verdi: ' ' },
            { label: 'Signature', verdi: ' ' },
            { label: 'Name with capital letters', verdi: ' ' },
          ],
        },
        {
          label: 'Deleier',
          verdiliste: [
            { label: 'Viktig2', verdi: ' ' },
            { label: 'Place and date', verdi: ' ' },
            { label: 'Signature', verdi: ' ' },
            { label: 'Name with capital letters', verdi: ' ' },
          ],
        },
      ],
    },
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'en' },
  bunntekst: {
    upperleft: 'ID: 20905995783',
    lowerleft: 'Form number: pdfcomponents',
    upperRight: null,
    lowerMiddle: VERSION_FOOTER_EN,
  },
};

const expectedAttachmentWithComment = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' }] },
    { label: 'Standard felter', verdiliste: defaultStandardAlertsNb },
    {
      label: 'Vedlegg',
      verdiliste: [
        { label: 'Vedlegg', verdi: 'Jeg legger det ved dette skjemaet' },
        {
          label: 'Mer info',
          verdiliste: [{ label: 'Dette er en kommentar til vedlegget.' }],
          visningsVariant: 'PUNKTLISTE',
        },
        { label: 'Annen dokumentasjon', verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
      ],
    },
    multipleSignaturesSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '20905995783'),
};

const expectedEscapedCharacters = {
  label: 'Components',
  verdiliste: [
    introSectionNb,
    { label: 'Dine opplysninger', verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '20905995783' }] },
    {
      label: 'Standard felter',
      verdiliste: [
        { label: 'Tekstfelt', verdi: 'Navn med  tab' },
        {
          label: 'Tekstområde',
          verdi:
            'En del tekst\n\nsom viser utgifter\\\\text{ kr}\nnextline  og en tab til slutt\nsom skal bli erstattet med to mellomrom.\nDette er vertical tab unicode som skal erstattes med newline,\nog denne skal også bli newline.',
        },
        ...defaultStandardAlertsNb,
      ],
    },
    defaultAttachmentsSectionNb,
    multipleSignaturesSectionNb,
  ],
  skjemanummer: 'pdfcomponents',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: footerNb('pdfcomponents', '20905995783'),
};

export {
  expectedAttachmentWithComment,
  expectedComponentsAllDigital,
  expectedComponentsAllPaper,
  expectedComponentsIdentityDigital,
  expectedComponentsIdentityNologin,
  expectedComponentsIdentityPaper,
  expectedConditionalAllDigital,
  expectedConditionalMinimalDigital,
  expectedConditionalPaper,
  expectedDefaultEmptySignature,
  expectedEscapedCharacters,
  expectedMultipleSignaturesEnglish,
  expectedOldDefaultSignature,
};
