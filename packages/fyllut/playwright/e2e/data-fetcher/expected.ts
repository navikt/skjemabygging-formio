const expectedDataFetcherPdf = {
  label: 'DataFetcher i container',
  verdiliste: [
    {
      label: 'Veiledning',
      verdiliste: [{ label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' }],
    },
    {
      label: 'Velg aktivitet',
      verdiliste: [
        {
          label: 'Aktivitetsvelger',
          verdiliste: [{ label: 'Aktivitet 1' }],
          visningsVariant: 'PUNKTLISTE',
        },
      ],
    },
    {
      label: 'Vedlegg',
      verdiliste: [
        { label: 'Annen dokumentasjon', verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
      ],
    },
  ],
  skjemanummer: 'datafetchercontainer',
  pdfConfig: {
    harInnholdsfortegnelse: false,
    språk: 'nb',
  },
  bunntekst: {
    upperleft: 'F.nr: 08842748500',
    lowerleft: 'Skjemanummer: datafetchercontainer',
    upperRight: null,
    lowerMiddle: 'Versjon: dev-local/mr-sha/forms@git-sha',
  },
};

export { expectedDataFetcherPdf };
