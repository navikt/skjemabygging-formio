const expectedPersonSenderSubmission = {
  bruker: '08842748500',
  avsender: {
    idType: 'FNR',
    id: '22859597622',
    navn: 'Kari Sender',
  },
  formNumber: 'Party mapping 001',
  title: 'Party mapping person sender test form',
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
  ],
  otherUploadAvailable: false,
};

const expectedOrganizationSenderSubmission = {
  avsender: {
    idType: 'ORGNR',
    id: '889640782',
    navn: 'Test organization',
  },
  formNumber: 'Party mapping 002',
  title: 'Party mapping organization sender test form',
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
  ],
  otherUploadAvailable: false,
};

const expectedPrefillUnavailableSubmission = {
  bruker: '12345678911',
  formNumber: 'Party mapping 003',
  title: 'Party mapping prefill unavailable test form',
  tema: 'HJE',
  language: 'nb',
  attachments: [],
  otherUploadAvailable: false,
};

export { expectedOrganizationSenderSubmission, expectedPersonSenderSubmission, expectedPrefillUnavailableSubmission };
