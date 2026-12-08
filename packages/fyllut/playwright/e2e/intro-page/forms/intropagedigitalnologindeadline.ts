import { form, formProperties, htmlElement, panel, yourInformation } from '@mocks/builders/form';

const introPageDigitalNoLoginDeadlineForm = () =>
  form({
    title: 'Uinnlogget søknad',
    formNumber: 'TST 19-81.07',
    path: 'intropagedigitalnologindeadline',
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [htmlElement({ key: 'veiledningstekst', content: 'Her kan du søke om støtte til utgiftene.' })],
      }),
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
    ],
    properties: formProperties({
      formNumber: 'TST 19-81.07',
      submissionTypes: ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
    }),
  });

export { introPageDigitalNoLoginDeadlineForm };
