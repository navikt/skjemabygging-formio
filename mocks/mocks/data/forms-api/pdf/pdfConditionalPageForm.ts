import { alert, checkbox, container, identity, panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const pdfConditionalPageForm = () =>
  form({
    title: 'Conditional page',
    formNumber: 'conditional-page',
    path: 'conditionalpage',
    components: [
      panel({
        key: 'veiledning',
        title: 'Page 1',
        components: [
          container({
            key: 'dineOpplysninger',
            label: 'Dine opplysninger',
            yourInformation: true,
            components: [
              identity({
                key: 'identitet',
                label: 'Identitet',
                prefill: true,
              }),
            ],
          }),
          checkbox({
            key: 'Avkryssingsboks',
            label: 'Avkryssingsboks',
            validate: { required: false },
          }),
          textField({
            key: 'tekstfelt',
            label: 'Tekstfelt',
            validate: { required: false },
          }),
        ],
      }),
      panel({
        conditional: {
          show: true,
          when: 'Avkryssingsboks',
          eq: 'true',
        },
        key: 'page2',
        title: 'Page 2',
        components: [
          checkbox({
            key: 'Avkryssingsboks1',
            label: ' Avkryssingsboks 1',
            validate: { required: false },
          }),
          textField({
            key: 'tekstfelt',
            label: 'Tekstfelt',
            validate: { required: false },
          }),
        ],
      }),
      panel({
        conditional: {
          show: true,
          when: 'Avkryssingsboks1',
          eq: 'true',
        },
        key: 'page3',
        title: 'Page 3',
        components: [
          checkbox({
            key: 'Avkryssingsboks2',
            label: 'Avkryssingsboks 2',
            validate: { required: false },
          }),
          checkbox({
            conditional: {
              show: true,
              when: 'Avkryssingsboks2',
              eq: 'true',
            },
            key: 'Avkryssingsboks3',
            label: 'Avkryssingsboks 3',
            validate: { required: false },
          }),
          textField({
            key: 'tekstfelt',
            label: 'Tekstfelt',
            validate: { required: false },
          }),
          alert({
            conditional: {
              show: true,
              when: 'Avkryssingsboks3',
              eq: 'true',
            },
            content: '<p>Dette er en tekst.</p>',
            key: 'alertstripe',
          }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'conditional-page',
      submissionTypes: ['DIGITAL_NO_LOGIN', 'DIGITAL', 'PAPER'],
    }),
  });

const pdfConditionalPageTranslations = () => getMockTranslationsFromForm(pdfConditionalPageForm());

export { pdfConditionalPageForm, pdfConditionalPageTranslations };
