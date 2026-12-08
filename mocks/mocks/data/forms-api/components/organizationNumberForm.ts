import { organizationNumber, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const organizationNumberForm = () => {
  const formNumber = 'organizationnumber';

  return form({
    title: 'OrganizationNumber component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          organizationNumber({
            label: 'Organisasjonsnummer',
          }),
          organizationNumber({
            label: 'Organisasjonsnummer med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          organizationNumber({
            label: 'Organisasjonsnummer påkrevd',
            validate: { required: true, custom: 'valid = instance.validateOrganizationNumber(input)' },
          }),
          organizationNumber({
            label: 'Organisasjonsnummer ikke påkrevd',
            validate: { required: false },
          }),
          organizationNumber({
            label: 'Organisasjonsnummer ugyldig format',
            validate: { required: false, custom: 'valid = instance.validateOrganizationNumber(input)' },
          }),
        ],
      }),
    ],
  });
};

const organizationNumberTranslations = () => getMockTranslationsFromForm(organizationNumberForm());

export { organizationNumberForm, organizationNumberTranslations };
