import { defineSpecMocks } from '@mocks/builders';
import { nologinSubmissionForm, nologinYourInfoForm, nologinYourInfoTranslations } from './form';

const EXCLUDE_DYNAMIC_SUBMISSION_FIELDS = ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'];
const EXCLUDE_DYNAMIC_PDF_FIELDS = ['bunntekst.upperMiddle', 'bunntekst.lowerMiddle'];

export default defineSpecMocks({
  forms: [
    { form: nologinSubmissionForm() },
    { form: nologinYourInfoForm(), translations: nologinYourInfoTranslations() },
  ],
  scenarios: {
    'submit-tc01': {
      'familiePdf.createPdf': {
        expectBody: {
          body: {
            label: 'Uinnlogget søknad',
            verdiliste: [
              {
                label: 'Introduksjon',
                verdiliste: [{ label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', verdi: 'Ja' }],
              },
              {
                label: 'Veiledning',
                verdiliste: [{ label: 'Her kan du søke om støtte til utgiftene.', visningsVariant: 'HTML' }],
              },
              {
                label: 'Dine opplysninger',
                verdiliste: [
                  { label: 'Fornavn', verdi: 'Ola' },
                  { label: 'Etternavn', verdi: 'Nordmann' },
                  { label: 'Fødselsnummer eller d-nummer', verdi: '08842748500' },
                ],
              },
              {
                label: 'Utdanning',
                verdiliste: [{ label: 'Høyeste fullførte utdanning', verdi: 'Annet' }],
              },
              {
                label: 'Vedlegg',
                verdiliste: [
                  { label: 'Vedlegg med masse greier', verdi: 'Jeg har levert denne dokumentasjonen tidligere' },
                  {
                    label: 'Tilleggsinfo 3',
                    verdiliste: [{ label: 'Ble levert i fjor' }],
                    visningsVariant: 'PUNKTLISTE',
                  },
                  { label: 'Bekreftelse på utdanning', verdi: 'Jeg laster opp dette nå' },
                  {
                    label: 'Annen dokumentasjon',
                    verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved',
                  },
                ],
              },
              {
                label: 'Underskrift',
                verdiliste: [{ label: 'Legitimasjon', verdi: 'Norsk pass' }],
              },
            ],
            skjemanummer: 'TST 19-81.07',
            pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
            bunntekst: {
              upperleft: 'F.nr: 08842748500',
              lowerleft: 'Skjemanummer: TST 19-81.07',
              upperRight: null,
            },
          },
          exclude: EXCLUDE_DYNAMIC_PDF_FIELDS,
        },
      },
      'innsending.submitNologin': {
        expectBody: {
          body: {
            bruker: '08842748500',
            formNumber: 'TST 19-81.07',
            title: 'Uinnlogget søknad',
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
                attachmentCode: 'V2',
                label: 'Vedlegg med masse greier',
                title: 'Vanlig vedlegg',
                uploadStatus: 'LevertDokumentasjonTidligere',
                description: 'Beskrivelse til vedlegget',
              },
              {
                attachmentCode: 'U1',
                label: 'Bekreftelse på utdanning',
                title: 'Bekreftelse på utdanning',
                uploadStatus: 'LastetOpp',
                description: null,
              },
              {
                attachmentCode: 'N6',
                label: 'Annen dokumentasjon',
                title: 'Annet',
                uploadStatus: 'SendesIkke',
                description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
              },
            ],
            otherUploadAvailable: true,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'submit-tc02': {
      'innsending.submitNologin': {
        expectBody: {
          body: {
            bruker: '08842748500',
            formNumber: 'TST 19-81.07',
            title: 'Uinnlogget søknad',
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
                attachmentCode: 'V2',
                label: 'Vedlegg med masse greier',
                title: 'Vanlig vedlegg',
                uploadStatus: 'SendSenere',
                description: 'Beskrivelse til vedlegget',
              },
              {
                attachmentCode: 'U1',
                label: 'Bekreftelse på utdanning',
                title: 'Bekreftelse på utdanning',
                uploadStatus: 'LastetOpp',
                description: null,
              },
              {
                attachmentCode: 'N6',
                label: 'Vitnemål',
                title: 'Annet',
                uploadStatus: 'LastetOpp',
                description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
              },
              {
                attachmentCode: 'N6',
                label: 'Egenerklæring',
                title: 'Annet',
                uploadStatus: 'LastetOpp',
                description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
              },
            ],
            otherUploadAvailable: true,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'submit-tc05': {
      'innsending.submitNologin': {
        expectBody: {
          body: {
            bruker: '08842748500',
            formNumber: 'TST 19-81.07',
            title: 'Uinnlogget søknad',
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
                attachmentCode: 'V2',
                label: 'Vedlegg med masse greier',
                title: 'Vanlig vedlegg',
                uploadStatus: 'LevertDokumentasjonTidligere',
                description: 'Beskrivelse til vedlegget',
              },
              {
                attachmentCode: 'N6',
                label: 'Annen dokumentasjon',
                title: 'Annet',
                uploadStatus: 'SendesIkke',
                description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
              },
            ],
            otherUploadAvailable: true,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'submit-tc06a': {
      'familiePdf.createPdf': {
        expectBody: {
          body: {
            label: 'Nologin test form',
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
                ],
              },
              {
                label: 'Utdanning',
                verdiliste: [{ label: 'Høyeste fullførte utdanning', verdi: 'Videregående' }],
              },
              {
                label: 'Vedlegg',
                verdiliste: [
                  {
                    label: 'Annen dokumentasjon',
                    verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved',
                  },
                ],
              },
              {
                label: 'Underskrift',
                verdiliste: [{ label: 'Legitimasjon', verdi: 'Norsk pass' }],
              },
            ],
            skjemanummer: 'Nologin 001',
            pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
            bunntekst: {
              upperleft: 'F.nr: 08842748500',
              lowerleft: 'Skjemanummer: Nologin 001',
              upperRight: null,
            },
          },
          exclude: EXCLUDE_DYNAMIC_PDF_FIELDS,
        },
      },
      'innsending.submitNologin': {
        expectBody: {
          body: {
            bruker: '08842748500',
            formNumber: 'Nologin 001',
            title: 'Nologin test form',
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
                attachmentCode: 'N6',
                label: 'Annen dokumentasjon',
                title: 'Annet',
                uploadStatus: 'SendesIkke',
                description: '<p>Har du noen annen dokumentasjon du ønsker å legge ved?</p>',
              },
            ],
            otherUploadAvailable: true,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'submit-tc06b': {
      'familiePdf.createPdf': {
        expectBody: {
          body: {
            label: 'Nologin test form',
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
                  { label: 'Fødselsdato (dd.mm.åååå)', verdi: '01.01.1980' },
                  { label: 'Adresse', verdi: 'Testveien 1C, 1234 Plassen' },
                  { label: 'Gyldig fra (dd.mm.åååå)', verdi: '18.02.2026' },
                ],
              },
              {
                label: 'Utdanning',
                verdiliste: [{ label: 'Høyeste fullførte utdanning', verdi: 'Videregående' }],
              },
              {
                label: 'Vedlegg',
                verdiliste: [
                  {
                    label: 'Annen dokumentasjon',
                    verdi: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved',
                  },
                ],
              },
              {
                label: 'Underskrift',
                verdiliste: [{ label: 'Legitimasjon', verdi: 'Norsk pass' }],
              },
            ],
            skjemanummer: 'Nologin 001',
            pdfConfig: { harInnholdsfortegnelse: false, språk: 'nb' },
            bunntekst: {
              upperleft: 'F.nr: —',
              lowerleft: 'Skjemanummer: Nologin 001',
              upperRight: null,
            },
          },
          exclude: EXCLUDE_DYNAMIC_PDF_FIELDS,
        },
      },
      'innsending.submitNologin': {
        expectBody: {
          body: {
            avsender: { navn: 'Ola Nordmann' },
            formNumber: 'Nologin 001',
            title: 'Nologin test form',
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
                attachmentCode: 'N6',
                label: 'Annen dokumentasjon',
                title: 'Annet',
                uploadStatus: 'SendesIkke',
                description: '<p>Har du noen annen dokumentasjon du ønsker å legge ved?</p>',
              },
            ],
            otherUploadAvailable: true,
          },
          exclude: EXCLUDE_DYNAMIC_SUBMISSION_FIELDS,
        },
      },
    },
    'upload-service-unavailable': {
      'innsending.uploadFile': {
        status: 503,
        json: { message: 'NOLOGIN is not available', errorCode: 'temporarilyUnavailable' },
      },
    },
    'submit-service-unavailable': {
      'innsending.submitNologin': {
        status: 503,
        json: { message: 'NOLOGIN is not available', errorCode: 'temporarilyUnavailable' },
      },
    },
  },
});
