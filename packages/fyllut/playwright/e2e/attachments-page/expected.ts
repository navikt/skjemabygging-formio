const expectedSubmissionWithoutDeletedAttachment = {
  bruker: '08842748500',
  formNumber: 'DIGITAL-NOLOGIN-ATTACHMENT-PANEL',
  title: 'Digital no login with attachment panel',
  tema: 'HJE',
  language: 'nb',
  attachments: [
    {
      attachmentCode: 'K2',
      label: 'Norsk pass',
      title: 'Norsk pass',
      uploadStatus: 'LastetOpp',
      description: null,
    },
    {
      attachmentCode: 'r7',
      label: 'Informasjon om din næringsinntekt fra Norge eller utlandet',
      title: 'En vedleggstittel',
      uploadStatus: 'SendSenere',
      description: null,
    },
    {
      attachmentCode: 'V3',
      label: 'Vedlegg med ett valg',
      title: 'Vedlegg med ett valg',
      uploadStatus: 'LastetOpp',
      description: null,
    },
    {
      attachmentCode: 'N6',
      label: 'Vedleggstittel 1',
      title: 'Annet',
      uploadStatus: 'LastetOpp',
      description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
    },
  ],
  otherUploadAvailable: true,
};

export { expectedSubmissionWithoutDeletedAttachment };
