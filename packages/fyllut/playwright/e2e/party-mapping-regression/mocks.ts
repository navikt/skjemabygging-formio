import { defineSpecMocks } from '@mocks/builders';
import {
  organizationSenderPartyForm,
  organizationSenderPartyTranslations,
  personSenderPartyForm,
  personSenderPartyTranslations,
  prefillUnavailablePartyForm,
  prefillUnavailablePartyTranslations,
} from './form';

const EXCLUDE_DYNAMIC_SUBMISSION_FIELDS = ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'];

export default defineSpecMocks({
  forms: [
    { form: personSenderPartyForm(), translations: personSenderPartyTranslations() },
    { form: organizationSenderPartyForm(), translations: organizationSenderPartyTranslations() },
    { form: prefillUnavailablePartyForm(), translations: prefillUnavailablePartyTranslations() },
  ],
  scenarios: {
    'person-sender': {
      'innsending.submitNologin': {
        expectBody: {
          body: {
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
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'organization-sender': {
      'innsending.submitNologin': {
        expectBody: {
          body: {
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
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'prefill-unavailable': {
      'innsending.prefillData': { status: 500, text: 'Internal Server Error' },
      'innsending.submitDigital': {
        expectBody: {
          body: {
            bruker: '12345678911',
            formNumber: 'Party mapping 003',
            title: 'Party mapping prefill unavailable test form',
            tema: 'HJE',
            language: 'nb',
            attachments: [],
            otherUploadAvailable: false,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
  },
});
