import {
  attachment,
  container,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const formGroupForm = () => {
  const formNumber = 'formgroup';

  return form({
    title: 'FormGroup component test form',
    formNumber,
    path: 'formgroup',
    components: [
      panel({
        title: 'Visning',
        components: [
          formGroup({
            label: 'Skjemagruppe',
            key: 'skjemagruppe1',
            components: [textField({ label: 'Tekstfelt i gruppe' })],
          }),
          formGroup({
            label: 'Skjemagruppe med beskrivelse',
            key: 'skjemagruppe2',
            description: '<p>Dette er en beskrivelse av gruppen</p>',
            components: [textField({ label: 'Tekstfelt i gruppe med beskrivelse' })],
          }),
        ],
      }),
    ],
  });
};

const formGroupTranslations = () => getMockTranslationsFromForm(formGroupForm());

const formGroupNestedForm = () =>
  form({
    title: 'Test skjemagruppe og container',
    formNumber: 'formgroupnested',
    path: 'formgroupnested',
    components: [
      panel({
        key: 'skjemagrupper',
        title: 'Skjemagrupper',
        components: [
          formGroup({
            key: 'navSkjemagruppe',
            label: 'Skjemagruppe',
            legend: 'Skjemagruppe',
            components: [
              textField({
                key: 'tekstfeltInniSkjemagruppe',
                label: 'Tekstfelt inni skjemagruppe',
              }),
              formGroup({
                key: 'navSkjemagruppe1',
                label: 'Skjemagruppe',
                legend: 'Skjemagruppe inni skjemagruppe',
                components: [
                  textField({
                    key: 'tekstfeltInniSkjemagruppeInniSkjemagruppe',
                    label: 'Tekstfelt inni skjemagruppe inni skjemagruppe',
                  }),
                ],
              }),
            ],
          }),
          container({
            hideLabel: true,
            key: 'beholderMedSkjemagruppe',
            label: 'Beholder med skjemagruppe',
            components: [
              formGroup({
                key: 'navSkjemagruppe',
                label: 'Skjemagruppe',
                legend: 'Skjemagruppe inni container',
                components: [
                  textField({
                    key: 'tekstfeltInniSkjemagruppeInniContainer',
                    label: 'Tekstfelt inni skjemagruppe inni container',
                  }),
                ],
              }),
              formGroup({
                key: 'navSkjemagruppe1',
                label: 'Skjemagruppe',
                legend: 'Skjemagruppe med container',
                components: [
                  container({
                    hideLabel: true,
                    key: 'containerInniSkjemagruppe',
                    label: 'Container inni skjemagruppe',
                    components: [
                      textField({
                        key: 'tekstfeltInniContainerInniSkjemagruppe1',
                        label: 'Tekstfelt inni container inni skjemagruppe',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      panel({
        isAttachmentPanel: true,
        key: 'vedlegg',
        title: 'Vedlegg',
        components: [
          attachment({
            attachmentType: 'other',
            attachmentValues: {
              nei: { enabled: true },
              leggerVedNaa: { enabled: true },
            },
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            key: 'annenDokumentasjon',
            label: 'Annen dokumentasjon',
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'formgroupnested', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const formGroupNestedTranslations = () => getMockTranslationsFromForm(formGroupNestedForm());

export { formGroupForm, formGroupNestedForm, formGroupNestedTranslations, formGroupTranslations };
