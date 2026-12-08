import { checkbox, panel, radio, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const errorFocusForm = () =>
  form({
    title: 'Error focus navigation',
    formNumber: 'errorfocus',
    path: 'errorfocus',
    properties: formProperties({ formNumber: 'errorfocus', submissionTypes: ['PAPER'] }),
    components: [
      panel({
        key: 'answers',
        title: 'Answers',
        components: [
          textField({ key: 'answer', label: 'Answer' }),
          radio({
            key: 'choice',
            label: 'Choice',
            values: [
              { label: 'First choice', value: 'first' },
              { label: 'Second choice', value: 'second' },
            ],
          }),
          checkbox({ key: 'showDetails', label: 'Show details', validate: { required: false } }),
          textField({
            key: 'details',
            label: 'Details',
            validate: { required: false },
            conditional: { when: 'showDetails', eq: 'true', show: true },
          }),
        ],
      }),
      panel({
        key: 'followup',
        title: 'Follow-up',
        components: [textField({ key: 'followupAnswer', label: 'Additional answer', validate: { required: false } })],
      }),
    ],
  });

const errorFocusTranslations = () => getMockTranslationsFromForm(errorFocusForm());

export { errorFocusForm, errorFocusTranslations };
