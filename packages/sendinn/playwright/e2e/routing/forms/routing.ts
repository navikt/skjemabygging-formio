import { attachment, form, formProperties, panel } from '@mocks/builders/form';

const routingForm = () =>
  form({
    title: 'Sendinn routing',
    formNumber: 'routing',
    path: 'routing',
    properties: formProperties({ formNumber: 'routing', subsequentSubmissionTypes: ['PAPER'] }),
    components: [
      panel({
        title: 'Documents',
        components: [
          attachment({
            key: 'routingDocument',
            label: 'Routing document',
            properties: { vedleggskode: 'R1', vedleggstittel: 'Routing document' },
          }),
        ],
      }),
    ],
  });

export { routingForm };
