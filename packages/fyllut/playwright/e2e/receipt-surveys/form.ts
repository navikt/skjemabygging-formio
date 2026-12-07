import {
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  identity,
  panel,
  radio,
  sender,
  textField,
  yourInformation,
} from '@mocks/builders/form';

const SKYRA_SURVEY_SLUG = 'fyllut-playwright-survey';

const createDigitalSurveyBaseForm = (path: string, formNumber: string, title: string) =>
  form({
    title,
    formNumber,
    path,
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          yourInformation({
            key: 'dineOpplysninger',
            hidden: true,
            clearOnHide: false,
            components: [
              identity({
                prefill: true,
                hidden: true,
                clearOnHide: false,
                validate: { required: false },
              }),
            ],
          }),
          textField({ label: 'Tekstfelt', validate: { required: true } }),
        ],
      }),
    ],
    properties: formProperties({ formNumber, submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const skyraSurveyForm = () => {
  const base = createDigitalSurveyBaseForm('receiptsurveysskyra', 'RECEIPT-SURVEYS-SKYRA', 'Skyra survey form');
  return { ...base, properties: { ...base.properties, skyraSlug: SKYRA_SURVEY_SLUG } };
};

const skyraSurveyTranslations = () => getMockTranslationsFromForm(skyraSurveyForm());

const skyraSurveyNoSlugForm = () =>
  createDigitalSurveyBaseForm(
    'receiptsurveysskyranoslug',
    'RECEIPT-SURVEYS-SKYRA-NO-SLUG',
    'Skyra survey form without slug',
  );

const skyraSurveyNoSlugTranslations = () => getMockTranslationsFromForm(skyraSurveyNoSlugForm());

const receiptSurveysNoLoginForm = () =>
  form({
    title: 'Receipt surveys nologin form',
    formNumber: 'RECEIPT-SURVEYS-NOLOGIN',
    path: 'receiptsurveysnologin',
    components: [
      panel({
        title: 'Velg avsenderpanel',
        components: [
          radio({
            label: 'Velg avsenderpanel',
            key: 'senderPanelSelection',
            defaultValue: 'organization',
            validate: { required: false },
            values: [{ label: 'Organisasjon', value: 'organization' }],
          }),
        ],
      }),
      panel({
        title: 'Organisasjon',
        components: [
          sender({
            label: 'Mottaker (organisasjon)',
            key: 'mottakerOrganisasjon',
            senderRole: 'organization',
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'RECEIPT-SURVEYS-NOLOGIN', submissionTypes: ['DIGITAL_NO_LOGIN'] }),
  });

const receiptSurveysNoLoginTranslations = () => getMockTranslationsFromForm(receiptSurveysNoLoginForm());

export {
  receiptSurveysNoLoginForm,
  receiptSurveysNoLoginTranslations,
  SKYRA_SURVEY_SLUG,
  skyraSurveyForm,
  skyraSurveyNoSlugForm,
  skyraSurveyNoSlugTranslations,
  skyraSurveyTranslations,
};
