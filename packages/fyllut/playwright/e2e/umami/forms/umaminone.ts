import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const umamiNoneForm = () =>
  form({
    title: 'Umami none submission form',
    formNumber: 'UMAMI-NONE',
    path: 'umaminone',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            label: 'Nav skjema test',
            key: 'navSkjemaTest',
            validate: { required: true },
            properties: { vedleggskode: 'K1', vedleggskjema: 'nav100754', vedleggstittel: 'Kursbevis' },
            attachmentValues: {
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              ettersender: { enabled: true, showDeadline: true, additionalDocumentation: { enabled: false } },
            },
          }),
          attachment({
            attachmentType: 'other',
            key: 'annenDokumentasjon',
            validate: { required: true },
            attachmentValues: {
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              ettersender: { enabled: true, showDeadline: true, additionalDocumentation: { enabled: false } },
              nei: { enabled: true },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'UMAMI-NONE', submissionTypes: [] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const umamiNoneTranslations = () => getMockTranslationsFromForm(umamiNoneForm());

export { umamiNoneForm, umamiNoneTranslations };
