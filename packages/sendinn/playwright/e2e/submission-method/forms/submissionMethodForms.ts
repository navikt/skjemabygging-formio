import { attachment, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';
import { SubmissionType } from '@navikt/skjemadigitalisering-shared-domain';

const createMethodForm = (path: string, title: string, subsequentSubmissionTypes: SubmissionType[]) =>
  form({
    title,
    formNumber: 'NAV 12-34.56',
    path,
    status: 'published',
    publishedLanguages: ['en'],
    properties: formProperties({ formNumber: 'NAV 12-34.56', subsequentSubmissionTypes }),
    components: [
      panel({
        title: 'Documents',
        components: [
          attachment({
            key: 'methodDocument',
            label: 'Method document',
            properties: { vedleggskode: 'M1', vedleggstittel: 'Method document' },
          }),
        ],
      }),
    ],
  });

const submissionMethodForms = () =>
  [
    createMethodForm('submissionmethodmulti', 'Multi-method form', ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN']),
    createMethodForm('submissionmethodpaperonly', 'Paper-only form', ['PAPER']),
    createMethodForm('submissionmethoddigitalonly', 'Digital-only form', ['DIGITAL']),
    createMethodForm('submissionmethodnologinonly', 'No-login-only form', ['DIGITAL_NO_LOGIN']),
    createMethodForm('submissionmethodnone', 'No ettersending form', []),
  ].map((item) => ({ form: item, translations: getMockTranslationsFromForm(item) }));

export { submissionMethodForms };
