import { attachment, form, getMockTranslationsFromForm, panel, radio, yourInformation } from '@mocks/builders/form';

const nologinYourInfoForm = () =>
  form({
    title: 'Nologin test form',
    formNumber: 'Nologin 001',
    path: 'nologin001',
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
      panel({
        title: 'Utdanning',
        components: [
          radio({
            label: 'Høyeste fullførte utdanning',
            key: 'hoyesteFullforteUtdanning',
            values: [
              { label: 'Grunnskole', value: 'grunnskole' },
              { label: 'Videregående', value: 'videregaende' },
              { label: 'Universitet eller høgskole', value: 'universitetEllerHogskole' },
              { label: 'Annet', value: 'annet' },
            ],
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            validate: { required: true },
            attachmentType: 'default',
            label: 'Bekreftelse på utdanning',
            properties: { vedleggskode: 'U1', vedleggstittel: 'Bekreftelse på utdanning' },
            conditional: {
              show: true,
              when: 'hoyesteFullforteUtdanning',
              eq: 'annet',
            },
          }),
          attachment({ validate: { required: true }, attachmentType: 'other' }),
        ],
      }),
    ],
  });

const nologinYourInfoTranslations = () => getMockTranslationsFromForm(nologinYourInfoForm());

export { nologinYourInfoForm, nologinYourInfoTranslations };
