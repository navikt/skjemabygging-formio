import { attachment, form, panel } from '@mocks/builders/form';

const routingForm = () =>
  form({
    title: 'Sendinn routing',
    formNumber: 'routing',
    path: 'routing',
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
