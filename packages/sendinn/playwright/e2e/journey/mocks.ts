import { defineSpecMocks } from '@mocks/builders';
import { journeyForm, journeyTranslations } from './forms/journey';

const withProperties = (properties: Record<string, unknown>) => {
  const form = journeyForm();
  return { ...form, properties: { ...form.properties, ...properties } };
};

export default defineSpecMocks({
  forms: [{ form: journeyForm(), translations: journeyTranslations() }],
  endpoints: {
    'formsApi.form': {
      'forced-unit': { json: withProperties({ enhetMaVelgesVedPapirInnsending: true }) },
      'hidden-user-type': { json: withProperties({ hideUserTypes: true }) },
    },
    'norg2.navUnits': {
      'no-matching-types': {
        json: [
          { enhetNr: '0303', navn: 'Nav Gamma', type: 'YTA', oppgavebehandler: true },
          { enhetNr: '2990', navn: 'Nav IT-avdelingen', type: 'IT', oppgavebehandler: true },
          { enhetNr: '0000', navn: 'Nav ukjent', type: 'LOKAL', oppgavebehandler: true },
        ],
      },
      unavailable: {
        status: 503,
        headers: { 'x-correlation-id': 'nav-unit-upstream' },
        json: { message: 'Nav unit service unavailable', correlationId: 'nav-unit-upstream' },
      },
    },
  },
});
