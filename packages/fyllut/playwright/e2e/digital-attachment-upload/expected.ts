const expectedPdfRequest = {
  label: 'Form with attachments',
  verdiliste: [
    {
      label: 'Introduksjon',
      verdiliste: [{ label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', verdi: 'Ja' }],
    },
    {
      label: 'Dine opplysninger',
      verdiliste: [
        { label: 'Fornavn', verdi: 'Ola' },
        { label: 'Etternavn', verdi: 'Nordmann' },
        { label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' },
        { label: 'Adresse', verdi: 'Testveien 1C, 1234 Plassen, Norge' },
      ],
    },
    { label: 'Diverse', verdiliste: [{ label: 'Radiopanel 1', verdi: 'Radiovalg 1' }] },
    {
      label: 'Vedlegg',
      verdiliste: [
        { label: 'Vedlegg 1', verdi: 'Jeg laster opp dette nå' },
        { label: 'Vedlegg 2', verdi: 'Jeg laster opp dette nå' },
        { label: 'Vedlegg upload-only', verdi: 'Jeg laster opp dette nå' },
        { label: 'Annen dokumentasjon - Annet vedlegg 1', verdi: 'Jeg laster opp dette nå' },
      ],
    },
  ],
  skjemanummer: 'Attach 001',
  pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
  bunntekst: {
    upperleft: 'F.nr: 08842748500',
    lowerleft: 'Skjemanummer: Attach 001',
    upperRight: null,
  },
};

const expectedDigitalSubmission = {
  bruker: '08842748500',
  formNumber: 'Attach 001',
  title: 'Form with attachments',
  tema: 'HJE',
  language: 'nb',
  attachments: [
    {
      attachmentCode: 'V1',
      label: 'Vedlegg 1',
      title: 'Vedleggstittel 1',
      uploadStatus: 'LastetOpp',
      description: null,
    },
    {
      attachmentCode: 'V2',
      label: 'Vedlegg 2',
      title: 'Vedleggstittel 2',
      uploadStatus: 'LastetOpp',
      description: null,
    },
    {
      attachmentCode: 'V9',
      label: 'Vedlegg upload-only',
      title: 'Vedlegg upload-only',
      uploadStatus: 'LastetOpp',
      description: null,
    },
    {
      attachmentCode: 'N6',
      label: 'Annet vedlegg 1',
      title: 'Annet',
      uploadStatus: 'LastetOpp',
      description: '<p>Har du noen annen dokumentasjon du ønsker å legge ved?</p>',
    },
  ],
  otherUploadAvailable: true,
  grantUserDigitalAccess: true,
};

export { expectedDigitalSubmission, expectedPdfRequest };
