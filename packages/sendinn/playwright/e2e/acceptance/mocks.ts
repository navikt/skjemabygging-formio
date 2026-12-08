import { defineSpecMocks } from '@mocks/builders';
import { acceptanceForms } from './forms/acceptance';

export default defineSpecMocks({
  forms: acceptanceForms(),
  endpoints: {
    'norg2.navUnits': {
      unavailable: { status: 503, json: { message: 'Nav unit service unavailable' } },
    },
  },
});
