import { container, htmlElement, panel, radio, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const containerSkjemagruppeContainerForm = () =>
  form({
    title: 'Nested containers',
    formNumber: 'container123',
    path: 'container123',
    components: [
      panel({
        key: 'introduksjon',
        title: 'Introduksjon',
        components: [
          htmlElement({
            content: '<p>Her er litt tekst...</p>',
            key: 'htmlelement',
            textDisplay: 'form',
          }),
        ],
      }),
      panel({
        key: 'visBeholdere',
        title: 'Vis beholdere',
        components: [
          radio({
            key: 'visYtreContainer',
            label: 'Vis ytre container',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            key: 'visIndreContainer',
            label: 'Vis indre container',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          container({
            conditional: {
              show: true,
              when: 'visYtreContainer',
              eq: 'ja',
            },
            hideLabel: true,
            key: 'ytreContainer',
            label: 'Ytre container',
            components: [
              textField({
                key: 'ytreTekstfelt',
                label: 'Ytre tekstfelt',
                validate: { required: false },
              }),
              container({
                conditional: {
                  show: true,
                  when: 'visIndreContainer',
                  eq: 'ja',
                },
                hideLabel: true,
                key: 'indreContainer',
                label: 'Indre container',
                components: [
                  textField({
                    key: 'indreTekstfelt',
                    label: 'Indre tekstfelt',
                    validate: { required: false },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'container123', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const containerSkjemagruppeContainerTranslations = () =>
  getMockTranslationsFromForm(containerSkjemagruppeContainerForm());

export { containerSkjemagruppeContainerForm, containerSkjemagruppeContainerTranslations };
