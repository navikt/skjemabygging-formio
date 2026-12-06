import { attachment, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const attachmentForm = () => {
  const formNumber = 'attachment';

  return form({
    title: 'Attachment component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          attachment({
            key: 'vedlegg1',
            attachmentType: 'default',
          }),
          attachment({
            key: 'vedlegg2',
            attachmentType: 'default',
            label: 'Vedlegg med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Annet',
        components: [
          attachment({
            key: 'annenDokumentasjon',
            attachmentType: 'other',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          attachment({
            key: 'vedleggPakrevd',
            attachmentType: 'default',
            label: 'Vedlegg påkrevd',
          }),
          attachment({
            key: 'vedleggIkkePakrevd',
            attachmentType: 'default',
            label: 'Vedlegg ikke påkrevd',
            validate: { required: false },
          }),
        ],
      }),
      panel({
        isAttachmentPanel: true,
        key: 'vedleggsinnstillinger',
        title: 'Vedleggsinnstillinger',
        components: [
          attachment({
            attachmentType: 'other',
            attachmentValues: {
              nei: {
                enabled: true,
                additionalDocumentation: {
                  enabled: false,
                },
              },
              ettersender: {
                enabled: true,
                showDeadline: true,
                additionalDocumentation: {
                  enabled: false,
                },
              },
              leggerVedNaa: {
                enabled: true,
                additionalDocumentation: {
                  enabled: true,
                  label: 'Ledetekst tilleggsinformasjon',
                  description: 'Beskrivelse av krav til tilleggsinformasjon',
                },
              },
            },
            key: 'nyVedleggskomponent',
            label: 'Ny vedleggskomponent',
          }),
          attachment({
            attachmentType: 'default',
            attachmentValues: {
              nav: { enabled: false, additionalDocumentation: {} },
              andre: { enabled: false, additionalDocumentation: {} },
              harIkke: { enabled: false, additionalDocumentation: {} },
              ettersender: { enabled: false },
              leggerVedNaa: {
                enabled: true,
                additionalDocumentation: { enabled: false },
              },
              levertTidligere: { enabled: false },
            },
            key: 'vedlegg-med-ett-valg',
            label: 'Vedlegg med ett valg',
          }),
          attachment({
            key: 'oldAttachment',
            label: 'Gammel radio komponent',
          }),
          {
            ...attachment({
              key: 'legacyValuesAttachment',
              label: 'Legacy values array',
              validate: { required: false },
            }),
            attachmentValues: undefined,
            values: [
              {
                label: 'Jeg legger det ved denne søknaden (anbefalt)',
                value: 'leggerVedNaa',
              },
              {
                label: 'Jeg ettersender dokumentasjonen senere',
                value: 'ettersender',
              },
            ],
          },
        ],
      }),
    ],
  });
};

const attachmentTranslations = () => {
  const translations = getMockTranslationsFromForm(attachmentForm());

  return {
    ...translations,
    data: {
      ...translations.data,
      i18n: {
        ...translations.data.i18n,
        Vedlegg: 'Vedlegg (en)',
      },
    },
  };
};

const attachmentUploadOnlyForm = () => {
  const formNumber = 'attachmentuploadonly';

  return form({
    title: 'Attachment upload-only component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'vedleggUploadOnly',
            attachmentType: 'default',
            label: 'Vedlegg upload-only',
            validate: { required: true },
            attachmentValues: {
              nav: { enabled: false, additionalDocumentation: {} },
              andre: { enabled: false, additionalDocumentation: {} },
              harIkke: { enabled: false, additionalDocumentation: {} },
              ettersender: { enabled: false, showDeadline: false, additionalDocumentation: { enabled: false } },
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              levertTidligere: { enabled: false, additionalDocumentation: { enabled: false } },
            },
          }),
          attachment({
            key: 'annenDokumentasjonUploadOnly',
            attachmentType: 'other',
            label: 'Annen dokumentasjon upload-only',
            validate: { required: false },
            attachmentValues: {
              nei: { enabled: false },
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber, submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'] }),
  });
};

const attachmentUploadOnlyTranslations = () => getMockTranslationsFromForm(attachmentUploadOnlyForm());

export { attachmentForm, attachmentTranslations, attachmentUploadOnlyForm, attachmentUploadOnlyTranslations };
