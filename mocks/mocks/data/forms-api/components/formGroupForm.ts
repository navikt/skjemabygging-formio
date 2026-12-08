import { formGroup, panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

// Older published forms have form groups without the backgroundColor property.
const withoutBackgroundColor = ({ backgroundColor, ...component }: ReturnType<typeof formGroup>) => component;

const formGroupTestForm = () => {
  const formNumber = 'formgroup';

  return form({
    title: 'FormGroup component test form',
    formNumber: formNumber,
    path: formNumber,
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
          formGroup({
            label: 'Skjemagruppe uten bakgrunnsfarge',
            key: 'skjemagruppe3',
            backgroundColor: false,
            components: [textField({ label: 'Tekstfelt i gruppe uten bakgrunnsfarge' })],
          }),
          withoutBackgroundColor(
            formGroup({
              label: 'Skjemagruppe uten bakgrunnsfarge-egenskap',
              key: 'skjemagruppe4',
              components: [textField({ label: 'Tekstfelt i gruppe uten bakgrunnsfarge-egenskap' })],
            }),
          ),
        ],
      }),
    ],
  });
};

const formGroupTranslations = () => getMockTranslationsFromForm(formGroupTestForm());

export { formGroupTestForm, formGroupTranslations };
